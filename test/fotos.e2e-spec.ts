import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../dist/app.module.js';
import { configurarApp } from '../dist/app.setup.js';

describe('API de fotos (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    configurarApp(app);
    await app.init();

    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@album.com', password: process.env.SEED_ADMIN_PASSWORD ?? 'Admin12345' })
      .expect(200);
    token = res.body.access_token;
    expect(token).toEqual(expect.any(String));
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /api/fotos lista con paginación', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/fotos')
      .query({ page: 2, limit: 5 })
      .expect(200);

    expect(body).toMatchObject({ total: expect.any(Number), page: 2, limit: 5 });
    expect(body.total).toBeGreaterThanOrEqual(10);
    expect(body.data).toHaveLength(5);
  });

  it('GET /api/fotos/999999 devuelve 404', () =>
    request(app.getHttpServer()).get('/api/fotos/999999').expect(404));

  it('POST /api/fotos sin token devuelve 401', () =>
    request(app.getHttpServer()).post('/api/fotos').send({}).expect(401));

  it('POST /api/fotos con datos inválidos devuelve 400', () =>
    request(app.getHttpServer())
      .post('/api/fotos')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: '', calificacion: 9, ruta: 'no-es-url' })
      .expect(400));

  it('un administrador puede crear y eliminar una foto', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/fotos')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'Foto de prueba e2e', calificacion: 4, ruta: 'https://picsum.photos/id/10/600/400' })
      .expect(201);

    await request(app.getHttpServer())
      .delete(`/api/fotos/${body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);
  });
});
