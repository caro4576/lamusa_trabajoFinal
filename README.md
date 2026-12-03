# La Musa Backend - Proyecto Final UNTREF

## Descripción

API REST desarrollada como trabajo final de la Diplomatura
en Desarrollo Backend de la Universidad Nacional de Tres
de Febrero (UNTREF), 2026.

El proyecto permite administrar el contenido artístico y
literario de La Musa Incarnata mediante una API con
autenticación, gestión de usuarios y control de permisos.

El alcance del proyecto comprende únicamente el backend,
sin interfaz gráfica de usuario.

## Funcionalidades

- Gestión de libros, obras y escrituras.
- Consulta y actualización del perfil artístico.
- Gestión de usuarios.
- Autenticación mediante JWT.
- Autorización mediante roles.
- Almacenamiento seguro de contraseñas con bcryptjs.
- Filtrado de escrituras por categoría.
- Manejo de errores.
- Documentación interactiva con Swagger.

## Tecnologías utilizadas

- JavaScript (ES Modules)
- Node.js
- Express
- MongoDB Atlas
- Mongoose
- bcryptjs
- jsonwebtoken
- dotenv
- Helmet
- express-rate-limit
- Swagger / OpenAPI

## Arquitectura

El proyecto utiliza una estructura modular que permite
separar las responsabilidades de la aplicación.

    backend/
    ├── config/
    ├── middlewares/
    ├── models/
    ├── routes/
    ├── .env.example
    ├── package.json
    └── server.js

- config: configuración de Swagger y administrador inicial.
- middlewares: autenticación, autorización y manejo de errores.
- models: esquemas y modelos de Mongoose.
- routes: definición de los endpoints de la API.
- server.js: configuración e inicio del servidor.

## Instalación

### 1. Clonar el repositorio

```bash
git clone -b backend-untref https://github.com/caro4576/lamusa_trabajoFinal.git
```

### 2. Ingresar al backend

```bash
cd lamusa_trabajoFinal/backend
```

### 3. Instalar las dependencias

```bash
npm ci
```

## Variables de entorno

Crear un archivo `.env` dentro de la carpeta `backend`,
utilizando `.env.example` como referencia.

```env
MONGO_URI=
ADMIN_USER=
ADMIN_PASSWORD_HASH=
ADMIN_AUTH_SECRET=
```

| Variable | Descripción |
|---|---|
| MONGO_URI | Cadena de conexión a MongoDB Atlas. |
| ADMIN_USER | Nombre del administrador inicial. |
| ADMIN_PASSWORD_HASH | Hash de la contraseña del administrador. |
| ADMIN_AUTH_SECRET | Clave secreta utilizada para firmar los JWT. |

Para utilizar MongoDB Atlas se requiere una base de datos,
un usuario con permisos de acceso y una dirección IP
autorizada.

### Generar el hash de la contraseña

Desde la carpeta backend, ejecutar:

```bash
node --input-type=module -e 'import bcrypt from "bcryptjs"; console.log(await bcrypt.hash("CONTRASENA_DE_PRUEBA", 12))'
```

Reemplazar la contraseña de ejemplo por una contraseña
propia y copiar el hash generado en `ADMIN_PASSWORD_HASH`.

### Generar la clave secreta JWT

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copiar el resultado en `ADMIN_AUTH_SECRET`.

El administrador inicial se crea automáticamente al iniciar
el servidor si todavía no existe en la base de datos.

El archivo `.env` contiene información sensible y no debe
subirse al repositorio.

## Ejecución

Modo normal:

```bash
npm start
```

Modo desarrollo:

```bash
npm run dev
```

Servidor local:

http://localhost:3000

## Autenticación y autorización

Las contraseñas se almacenan mediante hashing con bcryptjs.

Al iniciar sesión correctamente, el servidor genera un JWT
y lo almacena en una cookie HTTPOnly.

Los middlewares verifican la autenticación del usuario
y sus permisos antes de permitir el acceso a las rutas
protegidas.

### Roles

| Permiso | Visitante | Usuario | Administrador |
|---|---|---|---|
| Consultar contenido | Sí | Sí | Sí |
| Crear contenido | No | No | Sí |
| Actualizar contenido | No | No | Sí |
| Eliminar contenido | No | No | Sí |
| Gestionar usuarios | No | No | Sí |

## Endpoints

### Autenticación

| Método | Ruta | Acceso |
|---|---|---|
| POST | /api/login | Público |
| POST | /api/logout | Público |

### Libros

| Método | Ruta | Acceso |
|---|---|---|
| GET | /api/libros | Público |
| GET | /api/libros/:id | Público |
| POST | /api/libros | Administrador |
| PUT | /api/libros/:id | Administrador |
| DELETE | /api/libros/:id | Administrador |

### Escrituras

| Método | Ruta | Acceso |
|---|---|---|
| GET | /api/escrituras | Público |
| GET | /api/escrituras/:id | Público |
| POST | /api/escrituras | Administrador |
| PUT | /api/escrituras/:id | Administrador |
| DELETE | /api/escrituras/:id | Administrador |

### Obras

| Método | Ruta | Acceso |
|---|---|---|
| GET | /api/obras | Público |
| GET | /api/obras/:id | Público |
| GET | /api/obras/:id/imagen | Público |
| POST | /api/obras | Administrador |
| PUT | /api/obras/:id | Administrador |
| DELETE | /api/obras/:id | Administrador |

### Perfil

| Método | Ruta | Acceso |
|---|---|---|
| GET | /api/perfil | Público |
| PUT | /api/perfil | Administrador |

### Usuarios

| Método | Ruta | Acceso |
|---|---|---|
| GET | /api/usuarios | Administrador |
| POST | /api/usuarios | Administrador |
| DELETE | /api/usuarios/:id | Administrador |

## Parámetros de ruta y consulta

Se utiliza `req.params` para identificar recursos
mediante su ID.

Ejemplo:

```http
GET /api/libros/:id
```

Se utiliza `req.query` para filtrar escrituras
por categoría.

Ejemplo:

```http
GET /api/escrituras?categoria=poema
```

## Seguridad

- Hashing de contraseñas mediante bcryptjs.
- JWT almacenado en una cookie HTTPOnly.
- Control de acceso mediante roles.
- Variables sensibles protegidas mediante dotenv y .gitignore.
- Helmet para configurar encabezados HTTP de seguridad.
- express-rate-limit para limitar intentos fallidos de login.
- Exclusión del hash de contraseña en las consultas de usuarios.

## Manejo de errores

La API incluye middlewares para gestionar rutas
inexistentes y errores de la aplicación.

Principales códigos de respuesta HTTP:

| Código | Significado |
|---|---|
| 200 | Operación exitosa |
| 201 | Recurso creado |
| 400 | Solicitud incorrecta |
| 401 | Usuario no autenticado |
| 403 | Permisos insuficientes |
| 404 | Recurso o ruta no encontrada |
| 409 | Conflicto de datos |
| 422 | Contenido no procesable |
| 429 | Demasiadas solicitudes |
| 500 | Error interno del servidor |

## Documentación y pruebas

La API cuenta con 23 operaciones documentadas mediante
Swagger y OpenAPI.

Para acceder a la documentación interactiva:

http://localhost:3000/api-docs

### Secuencia de prueba

1. Consultar un recurso público.
2. Intentar crear un recurso sin autenticación.
3. Iniciar sesión como administrador.
4. Crear, consultar, actualizar y eliminar un recurso.
5. Crear un usuario con rol usuario.
6. Iniciar sesión con dicho usuario.
7. Comprobar las restricciones de acceso.
8. Probar el filtrado por categoría.
9. Cerrar sesión y verificar las rutas protegidas.
10. Comprobar el manejo de rutas inexistentes.

Las pruebas se realizan desde Swagger y permiten verificar
el funcionamiento de la API y su conexión con MongoDB Atlas.

## Autoría

**Carolina Bibbo**

Proyecto Final - Diplomatura en Desarrollo Backend

Universidad Nacional de Tres de Febrero (UNTREF)

2026