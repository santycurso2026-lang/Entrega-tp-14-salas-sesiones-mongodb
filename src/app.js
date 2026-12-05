// Configuración de la aplicación Express
// Se utiliza express, express-ejs-layouts y morgan para configurar la aplicación
// Se recomienda configurar la variable de entorno NODE_ENV con "production" en producción para habilitar la cookie segura
// Se recomienda configurar la variable de entorno PORT con el puerto en el que se ejecuta la aplicación
// Se recomienda configurar la variable de entorno HOST con el host en el que se ejecuta la aplicación
const express = require("express");
const expressLayouts = require("express-ejs-layouts");
// Se importa la configuración de la sesión de usuario desde config/sesion.js
// Se importa la función crearSesion para configurar la sesión de usuario en app.js
const morgan = require("morgan");
const path = require("node:path");
// Se importa la función compartirUsuario para compartir el usuario de la sesión con las vistas en app.js
// Se importa la constante nombreCookie para utilizarla en otros módulos si es necesario
const {
  // Se importan las funciones de middleware para crear un identificador de solicitud y medir la duración de la solicitud
  // Se importan las funciones de middleware para manejar los errores de la aplicación
  // Se importan las funciones de los controladores y rutas para manejar las solicitudes de reservas y autenticación
  crearIdentificadorSolicitud,
  medirDuracion,
} = require("./middleware/solicitudes");
const { crearManejadorErrores } = require("./middleware/errores");
const { crearControladorReservas } = require("./controladores/reservas");
const { crearRouterReservas } = require("./rutas/reservas");
const { crearRouterReservasApi } = require("./rutas/reservas-api");
const { crearRouterAuth, crearRouterAuthApi } = require("./rutas/auth");
const { crearSesion, compartirUsuario } = require("./config/sesion");
// Se exporta la función crearApp para ser utilizada en otros módulos
// Se exporta la función crearApp para configurar la aplicación Express en index.js
// Se recomienda configurar la variable de entorno PORT con el puerto en el que se ejecuta la aplicación
// Se recomienda configurar la variable de entorno HOST con el host en el que se ejecuta la aplicación

function crearApp({ servicioReservas, formatoRegistro }) {
  
  const app = express();
  app.locals.usuario = null;
  const controlador = crearControladorReservas(servicioReservas);
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "..", "views"));
  app.set("layout", "layouts/main");
  app.use(morgan(formatoRegistro));
  app.use(crearIdentificadorSolicitud());
  app.use(medirDuracion);
  app.use(expressLayouts);
  app.use(express.static(path.join(__dirname, "..", "public")));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(crearSesion());
  app.use(compartirUsuario);
  app.use("/auth", crearRouterAuth());
  app.use("/api/auth", crearRouterAuthApi());
  app.get("/", (req, res) => {
    res.render("inicio", { titulo: "Mercado artesanal" });
  });
  // Se configuran las rutas de la API y de la aplicación web para las reservas
  // Se utiliza el controlador de reservas para manejar las solicitudes de las rutas
  // Se maneja el error de ruta no encontrada para devolver un mensaje adecuado según el tipo de solicitud
  // Se maneja el error de la aplicación para renderizar la vista de formulario con los errores y los datos ingresados
  app.use("/api/reservas", crearRouterReservasApi(controlador));
  app.use("/reservas", crearRouterReservas(controlador));
  app.use((req, res) => {
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ error: "Ruta no encontrada." });
    }
    res.status(404).render("no-encontrado", {
      titulo: "Página no encontrada",
      mensaje: "La dirección solicitada no existe.",
    });
  });
  // Se configura el manejador de errores para renderizar la vista de formulario con los errores y los datos ingresados
  // Se utiliza la vista de formulario y el título de formulario según la ruta que generó el error
  // Se maneja el error de la aplicación para evitar que la aplicación se caiga
  app.use(
    crearManejadorErrores({
      vistaFormulario: "reservas/nuevo",
      tituloFormulario: "Nueva reserva",
    }),
  );
  // Se devuelve la aplicación Express configurada con las rutas, el controlador y el manejador de errores
  return app;
}
// Se exporta la función crearApp para ser utilizada en otros módulos
// Se exporta la función crearApp para configurar la aplicación Express en index.js
module.exports = { crearApp };
