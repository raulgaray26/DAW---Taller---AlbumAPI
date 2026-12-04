# Álbum de fotos · API

Backend del proyecto de Desarrollo de Aplicaciones Web. La API permite consultar una galería, organizar fotos en álbumes, añadir etiquetas y gestionar usuarios. El frontend de Angular consume esta API por HTTP.

- [Galería publicada](https://album-frontend-raulgaray26.onrender.com)
- [Swagger de producción](https://album-api-raulgaray26.onrender.com/docs)
- [Respuesta de ejemplo de la API](https://album-api-raulgaray26.onrender.com/api/fotos?page=1&limit=12)
- [Repositorio del frontend](https://github.com/raulgaray26/DAW---Taller---AlbumFrontend)

## Arquitectura

```mermaid
flowchart LR
    Angular["Angular 22 · sitio estático en Render"] -->|HTTPS y JSON| Nest["NestJS 12 · servicio web en Render"]
    Nest -->|TypeORM y TLS| Neon["PostgreSQL · Neon"]
```

Los controladores de NestJS reciben las peticiones, los DTO validan los datos y los servicios aplican las reglas de la aplicación. TypeORM guarda las fotos, los álbumes, las etiquetas y los usuarios en PostgreSQL. Cada foto se muestra a partir de la URL de imagen almacenada en `ruta`.

El login devuelve un JWT. Angular lo envía en la cabecera `Authorization: Bearer <token>` cuando llama a la API. NestJS verifica el token y aplica los permisos de cada ruta. Helmet agrega cabeceras HTTP de seguridad y CORS permite las peticiones desde el origen configurado para Angular.

## Rutas principales

| Operación | Ruta | Acceso |
| --- | --- | --- |
| Listar fotos | `GET /api/fotos` | Público |
| Consultar una foto | `GET /api/fotos/:id` | Público |
| Crear una foto | `POST /api/fotos` | Usuario autenticado |
| Editar una foto | `PATCH /api/fotos/:id` | Autor de la foto o administrador |
| Eliminar una foto | `DELETE /api/fotos/:id` | Administrador |
| Registrarse e iniciar sesión | `POST /api/auth/registro`, `POST /api/auth/login` | Público |
| Consultar el perfil | `GET /api/auth/perfil` | Usuario autenticado |
| Gestionar álbumes y consultar sus fotos | `/api/albumes`, `/api/albumes/:id/fotos` | Usuario autenticado |

El listado admite paginación, búsqueda por título y filtros por calificación y etiqueta. Su respuesta incluye `data` con las fotos, `total` con el número de coincidencias, `page` con la página actual y `limit` con el tamaño de página.

Para probar una ruta protegida en Swagger, crea una cuenta de prueba en la galería o en `POST /api/auth/registro`. Ejecuta `POST /api/auth/login` desde Swagger, copia el valor de `access_token` y pégalo en **Authorize**. Luego abre `GET /api/auth/perfil` y usa **Try it out → Execute**. Una sesión válida devuelve `200`.

## Ejecutar en local

Se usó Node.js 24. Ten disponible una base PostgreSQL y crea un archivo `.env` en la raíz de este repositorio con los valores de tu entorno.

```dotenv
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_clave_local
DB_NAME=album_api
JWT_SECRET=una_clave_larga_para_desarrollo
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:4200
```

```bash
npm ci
npm run start:dev
```

La API local queda en `http://localhost:3000/api` y Swagger en `http://localhost:3000/docs`. El frontend en modo desarrollo usa esta API.

### Migraciones, seed y pruebas

La migración inicial versiona el esquema. En desarrollo, TypeORM sincroniza las entidades al arrancar. En producción, la sincronización automática se desactiva y la API aplica las migraciones pendientes al iniciar.

Para reproducir las pruebas e2e, apunta `DB_NAME` a una base local vacía y separada. El seed reemplaza las fotos, los álbumes y las etiquetas de la base a la que apunta, por lo que estos comandos deben ejecutarse sobre la base de pruebas.

```bash
npm run migration:run
npm run seed
npm run test:e2e
```

El seed carga 3 álbumes, 6 etiquetas y 20 fotos de muestra. También crea `admin@album.com` si hace falta. La contraseña predeterminada de esa cuenta para las pruebas locales es `Admin12345`. En producción se usó una contraseña distinta, guardada en Render como `SEED_ADMIN_PASSWORD`.

Las cinco pruebas e2e usan Vitest y Supertest. Comprueban el listado paginado, los códigos `404`, `401` y `400`, y que un administrador puede crear y eliminar una foto con respuestas `201` y `204`.

## Despliegue y revisión en los paneles

La API se publica desde la rama `main` como **Web Service** gratuito en Render. Angular se publica como **Static Site** en el mismo espacio. PostgreSQL está en el plan gratuito de Neon. Esta instalación usa la base `neondb` de la rama `production` y se cargó con el catálogo de muestra.

| Configuración de la API en Render | Valor |
| --- | --- |
| Compilación | `npm ci --include=dev && npm run build` |
| Inicio | `npm run start:prod` |
| Comprobación de salud | `/api/fotos` |
| `NODE_ENV` | `production` |
| `CORS_ORIGIN` | `https://album-frontend-raulgaray26.onrender.com` |
| `DATABASE_URL` y `JWT_SECRET` | Variables privadas del servicio |

- **Render.** En el panel del servicio, **Deploys** muestra el despliegue activo y el commit. **Logs** muestra el inicio de NestJS y sus errores. **Environment** muestra las variables del servicio para quienes tengan acceso al espacio. [Panel de la API en Render](https://dashboard.render.com/web/srv-dc9esl59el5s73ef9blg)
- **Neon.** Entra al proyecto `my-first-project`. Abre **Postgres database → Tables** y selecciona la rama `production` y la base `neondb`. Puedes abrir `fotos` para ver el catálogo y `migrations` para ver la migración aplicada. [Consola de Neon](https://console.neon.tech/) · [Guía del editor SQL](https://neon.com/docs/get-started/query-with-neon-sql-editor)

En **Postgres database → SQL Editor** puedes comprobar la carga con una consulta de lectura.

```sql
SELECT id, titulo, calificacion, ruta
FROM fotos
ORDER BY id
LIMIT 20;
```

La API gratuita de Render entra en reposo después de 15 minutos sin tráfico. La primera petición tras ese periodo puede tardar alrededor de un minuto. [Límites del plan gratuito de Render](https://render.com/docs/free)
