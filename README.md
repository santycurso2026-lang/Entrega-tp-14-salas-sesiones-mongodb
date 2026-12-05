# Gestión de Reservas de Salas — Autenticación y Sesiones (TP 14)

Aplicación web y API REST desarrollada en Node.js con Express, EJS y MongoDB para la gestión de reservas de salas, incorporando registro de usuarios, inicio y cierre de sesión con cookies (`reservas.sid`) y protección de rutas de escritura.

## Requisitos previos

- **Node.js** (v18 o superior)
- **MongoDB** en ejecución local o en la nube (Atlas) mediante URI de conexión
- **Postman** (o cliente HTTP equivalente) para pruebas de la API

## Instalación y ejecución local (reproducible)

1. **Clonar el repositorio, entrar a la carpeta e instalar dependencias:**

   ```bash
   git clone <URL-DEL-REPOSITORIO>
   cd tp-14-salas-sesiones-mongodb
   npm install
   ```

2. **Dependencias del proyecto:**

   ```json
   {
     "dependencies": {
       "bcryptjs": "3.0.3",
       "connect-mongo": "5.1.0",
       "dotenv": "^18.0.9",
       "ejs": "^3.1.10",
       "express": "^5.3.0",
       "express-ejs-layouts": "^2.5.1",
       "express-session": "1.18.2",
       "mongoose": "^9.11.4",
       "morgan": "^1.12.1"
     },
     "devDependencies": {
       "@eslint/js": "^10.0.1",
       "eslint": "^10.11.0",
       "prettier": "^3.9.9"
     }
   }
   ```

3. **Configurar variables de entorno (sin subir secretos al repositorio):**

   Crea un archivo `.env` a partir de `.env.example` (verificando que `.env` esté ignorado en `.gitignore` y sin secretos reales en el repositorio):

   ```env
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<usuario>:<password>@<host>/mercado_reservas_u14?retryWrites=true&w=majority
   SESSION_SECRET=secreto-local-de-desarrollo
   ```

4. **Iniciar el servidor:**

   ```bash
   npm start
   ```

   La aplicación quedará disponible en `http://localhost:3000`.

## Rutas principales

### Interfaz Web

| Método | Ruta | Función y comportamiento |
| :--- | :--- | :--- |
| `GET` | `/reservas` | Listado y consulta pública de reservas con filtros. |
| `GET`, `POST` | `/auth/registro` | Alta de cuenta de usuario. |
| `GET`, `POST` | `/auth/login` | Inicio de sesión. |
| `POST` | `/auth/salir` | Cierre de sesión y redirección (`303`) a `/auth/login`. |
| `GET` (formularios) y `POST` | Rutas de alta, edición, cambio de estado y eliminación de reservas | Protegidos con `exigirSesion` (redirigen con `303` al login si no hay sesión). |

### API REST (`/api`)

| Método | Ruta | Función y comportamiento |
| :--- | :--- | :--- |
| `POST` | `/api/auth/registro` | Registro de usuario (`201` creado / `409` email duplicado). |
| `POST` | `/api/auth/login` | Inicio de sesión (`200` y envío de cookie `reservas.sid`). |
| `GET` | `/api/auth/sesion` | Consulta de sesión activa (`200` con `id` y `email`, o `401` sin sesión). |
| `POST` | `/api/auth/salir` | Cierre de sesión (`204`). |
| `GET` | `/api/reservas` y `/api/reservas/consulta` | Consultas públicas. |
| `POST`, `PUT`, `PATCH`, `DELETE` | `/api/reservas` | Protegidos con `exigirSesion` (`401` en JSON si no hay sesión). |

## Comprobaciones realizadas (TP 14)

Se verificaron los flujos de autenticación, sesión y protección de escrituras tanto en la API (`/api/...`) como en la interfaz web (`/reservas`, `/auth/...`), usando datos ficticios de prueba (por ejemplo, `ana@example.com`):

- **Registro y login:** se comprobó el alta de usuario (`201`), el rechazo de correos repetidos (`409`), el inicio de sesión (`200`) y la consulta del estado de sesión (`GET /api/auth/sesion`) devolviendo solo datos públicos como `id` y `email`, sin exponer datos sensibles.
- **Protección de escrituras:** se verificó que sin sesión activa las escrituras en la API (`POST`, `PUT`, `PATCH`, `DELETE`) devuelven `401` sin alterar los datos, y en la web redirigen con `303` al login sin ejecutar la acción ni reenviar un `POST` pendiente tras iniciar sesión. Las consultas públicas (`GET`) se mantuvieron accesibles.
- **Validaciones y consistencia API / Web:** con sesión activa se comprobó que se crean/modifican reservas visibles tanto en la API como en la web, y que la sesión no saltea las validaciones (`400` ante datos inválidos y `404` ante un ID inexistente de formato válido). Al cerrar sesión (`POST /auth/salir`), la API responde `204` y las escrituras vuelven a quedar bloqueadas (`401`).

### Preguntas de funcionamiento

- **¿Qué se guarda en usuarios y en sesiones?**
  En usuarios se guardan los datos de la cuenta —como el correo y el hash de la contraseña (nunca la clave en texto plano)—. En la sesión del servidor se guardan los datos necesarios para identificar al usuario autenticado (por ejemplo, su `id` y `email`) y el estado de su sesión activa, sin guardar su contraseña ni su hash.

- **¿Por qué no comparamos dos hashes nuevos?**
  Porque las funciones de hash seguras para contraseñas (como bcrypt) incorporan un valor aleatorio (*salt*) cada vez que generan un hash: si hasheas dos veces la misma clave, obtienes hashes distintos. Para verificar el login se toma la contraseña ingresada y se compara con el hash ya guardado usando la función de verificación correspondiente, que extrae el *salt* y comprueba la coincidencia.

- **¿Qué envía la cookie?**
  La cookie de sesión (como `reservas.sid`) envía al navegador o cliente solo un identificador de sesión firmado (no los datos sensibles ni la contraseña). En cada petición posterior, el cliente reenvía esa cookie para que el servidor ubique la sesión correspondiente en su almacén.

- **¿Por qué registrar no inicia sesión?**
  Porque dar de alta una cuenta y autenticar una sesión son dos pasos distintos: registrarse crea el usuario en el sistema, mientras que iniciar sesión verifica credenciales y abre una sesión activa. Separarlos evita que el alta cree sesiones automáticamente sin pasar por el flujo de login.

- **¿Qué se invalida al salir?**
  Al cerrar sesión se destruye o invalida la sesión en el servidor y se limpia/caduca la cookie asociada, de modo que ese identificador de sesión ya no es válido y las siguientes peticiones quedan sin autenticación (`401` en la API o redirigidas a login en la web).