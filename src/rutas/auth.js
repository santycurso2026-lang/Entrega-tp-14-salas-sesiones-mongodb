const express = require("express");
// Controlador de autenticación
// Importa las funciones del controlador de autenticación
const auth = require("../controladores/auth");
// Crea un router para las rutas de autenticación (registro, login, salir)
function crearRouterAuth() {
  // Crea un router para las rutas de autenticación (registro, login, salir)
 const router = express.Router();
 // Define las rutas para el registro, login y salir
 router.get("/registro", auth.mostrarRegistro);
 router.get("/login", auth.mostrarLogin);
 router.post("/registro", auth.registrar);
 router.post("/login", auth.ingresar);
 router.post("/salir", auth.salir);
 // Maneja los errores de autenticación
 router.use(auth.manejarErrorAuth);
 // Devuelve el router configurado
 return router;
}
// Crea un router para las rutas de autenticación de la API (registro, login, salir)
function crearRouterAuthApi() {
 
 const router = express.Router();
 // Define las rutas para el ver sesión, registro, login y salir
 router.get("/sesion", auth.verSesion);
 router.post("/registro", auth.registrar);
 router.post("/login", auth.ingresar);
 router.post("/salir", auth.salir);
 router.use(auth.manejarErrorAuth);
 return router;
}
// Exporta las funciones para crear los routers de autenticación

module.exports = { crearRouterAuth, crearRouterAuthApi };