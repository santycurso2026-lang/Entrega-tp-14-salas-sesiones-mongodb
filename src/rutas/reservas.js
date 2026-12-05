const { exigirSesion } = require("../middleware/autenticacion");
const express = require("express");
const {
  prepararAreaReservas,
  validarReserva,
} = require("../middleware/reservas");
function crearRouterReservas(controladorReservas) {
  const router = express.Router();
  router.use(prepararAreaReservas);
  router.get("/", controladorReservas.listar);
  router.get("/nuevo", exigirSesion, controladorReservas.mostrarFormulario);
  router.get("/:id/editar", exigirSesion, controladorReservas.mostrarEdicion);
  router.post("/:id/editar", exigirSesion, controladorReservas.guardarEdicion);
  router.get("/:id", controladorReservas.mostrarDetalle);
  router.post("/", exigirSesion, validarReserva, controladorReservas.crear);
  router.get(
    "/:id/disponibilidad",
    exigirSesion,
    controladorReservas.mostrarCambioParcial,
  );
  router.post(
    "/:id/disponibilidad",
    exigirSesion,
    controladorReservas.guardarCambioParcial,
  );
  router.get(
    "/:id/eliminar",
    exigirSesion,
    controladorReservas.mostrarEliminar,
  );
  router.post("/:id/eliminar", exigirSesion, controladorReservas.eliminarWeb);
  return router;
}
module.exports = { crearRouterReservas };

