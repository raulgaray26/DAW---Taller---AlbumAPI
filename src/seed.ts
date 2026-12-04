import bcrypt from 'bcryptjs';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module.js';
import { Foto } from './fotos/entities/foto.entity.js';
import { Album } from './albumes/entities/album.entity.js';
import { Etiqueta } from './fotos/entities/etiqueta.entity.js';
import { Rol, Usuario } from './usuarios/entities/usuario.entity.js';

const adminEmail = 'admin@album.com';
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
if (process.env.NODE_ENV === 'production' && !adminPassword) {
  throw new Error('Define SEED_ADMIN_PASSWORD antes de cargar datos de prueba en producción');
}

const app = await NestFactory.createApplicationContext(AppModule);
const ds = app.get(DataSource);
const azar = <T>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)];

try {
  await ds.transaction(async (manager) => {
    const usuarios = manager.getRepository(Usuario);
    const admin = await usuarios.findOneBy({ email: adminEmail });
    if (admin && admin.rol !== Rol.ADMIN) {
      throw new Error(`El usuario ${adminEmail} ya existe con otro rol`);
    }
    if (!admin) {
      await usuarios.save({
        nombre: 'Administrador',
        email: adminEmail,
        password: await bcrypt.hash(adminPassword ?? 'Admin12345', 10),
        rol: Rol.ADMIN,
      });
    }

    await manager.query('TRUNCATE fotos_equipadas, fotos, etiquetas, albumes RESTART IDENTITY CASCADE');
    const albumes = await manager.getRepository(Album).save(
      ['Viajes', 'Guayaquil', 'Naturaleza'].map((nombre) => ({ nombre })),
    );
    const etiquetas = await manager.getRepository(Etiqueta).save(
      ['playa', 'ciudad', 'noche', 'cielo', 'montaña', 'río'].map((texto) => ({ texto })),
    );

    for (let i = 1; i <= 20; i++) {
      await manager.getRepository(Foto).save({
        titulo: `Foto ${i}`,
        calificacion: Math.round(Math.random() * 50) / 10,
        ruta: `https://picsum.photos/id/${i * 10}/600/400`,
        album: azar(albumes),
        etiquetas: [...new Set([azar(etiquetas), azar(etiquetas)])],
      });
    }
  });
  console.log('3 álbumes, 6 etiquetas y 20 fotos insertadas.');
} finally {
  await app.close();
}
