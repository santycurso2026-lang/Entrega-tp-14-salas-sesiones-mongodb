// Importación de Mongoose
const mongoose = require("mongoose");
// Definición del esquema de usuario
const esquemaUsuario = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  claveHash: { type: String, required: true, select: false },
});
const Usuario = mongoose.model("Usuario", esquemaUsuario);
module.exports = { Usuario };
