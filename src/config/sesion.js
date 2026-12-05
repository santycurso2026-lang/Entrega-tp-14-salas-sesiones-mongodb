// Configuración de la sesión de usuario
// Se utiliza express-session y connect-mongo para almacenar las sesiones en MongoDB
// Se recomienda configurar la variable de entorno SESSION_SECRET con un valor aleatorio de al menos 32 caracteres
// Se recomienda configurar la variable de entorno NODE_ENV con "production" en producción para habilitar la cookie segura
// Se recomienda configurar la variable de entorno MONGODB_URI con la URL de conexión a MongoDB
// Se recomienda configurar la variable de entorno PORT con el puerto en el que se ejecuta la aplicación
// Se recomienda configurar la variable de entorno HOST con el host en el que se ejecuta la aplicación
const session = require("express-session");
const MongoStore = require("connect-mongo");
const mongoose = require("mongoose");
const nombreCookie = "reservas.sid";
const opcionesCookie = {
  path: "/",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};
// Función para crear la sesión de usuario
// Se utiliza el almacén de sesiones de MongoDB para guardar las sesiones en la colección "sesiones"
// Se utiliza el secreto de sesión configurado en la variable de entorno SESSION_SECRET
// Se utiliza la cookie de sesión configurada con el nombre y las opciones definidas
// Se establece un tiempo de expiración de 1 hora para la cookie de sesión
// Se establece resave y saveUninitialized en false para evitar guardar sesiones vacías
// Se maneja el error del almacén de sesiones para evitar que la aplicación se caiga
function crearSesion() {
  const secreto = process.env.SESSION_SECRET;
  if (!secreto || secreto.length < 32) {
    throw new Error(
      "Configurá SESSION_SECRET con un valor aleatorio de al menos 32 caracteres.",
    );
  }
  // Se crea el almacén de sesiones de MongoDB con la conexión de Mongoose
  // Se utiliza la colección "sesiones" para guardar las sesiones
  // Se maneja el error del almacén de sesiones para evitar que la aplicación se caiga
  const almacen = MongoStore.create({
    client: mongoose.connection.getClient(),
    collectionName: "sesiones",
  });
  // Se maneja el error del almacén de sesiones para evitar que la aplicación se caiga
  // Se imprime el nombre del error en la consola para facilitar la depuración
  almacen.on("error", (error) => {
    console.error("Error del almacén de sesiones:", error.name);
  });
  // Se devuelve la configuración de la sesión de usuario con el nombre, el secreto, el almacén, las opciones de cookie y el tiempo de expiración
  return session({
    name: nombreCookie,
    secret: secreto,
    store: almacen,
    resave: false,
    saveUninitialized: false,
    cookie: { ...opcionesCookie, maxAge: 60 * 60 * 1000 },
  });
}
// Función para compartir el usuario de la sesión con las vistas
// Se utiliza res.locals.usuario para almacenar el usuario de la sesión o null si no hay sesión
// Se utiliza res.set("Cache-Control", "no-store") para evitar que el navegador almacene en caché la página con información sensible
function compartirUsuario(req, res, next) {
  res.locals.usuario = req.session.usuario ?? null;
  res.set("Cache-Control", "no-store");
  next();
}
// Se exportan las funciones y constantes para ser utilizadas en otros módulos
// Se exporta la función crearSesion para configurar la sesión de usuario en app.js
// Se exporta la función compartirUsuario para compartir el usuario de la sesión con las vistas en app.js
// Se exporta la constante nombreCookie para utilizarla en otros módulos si es necesario
// Se exporta la constante opcionesCookie para utilizarla en otros módulos si es necesario
module.exports = {
  crearSesion,
  compartirUsuario,
  nombreCookie,
  opcionesCookie,
};
