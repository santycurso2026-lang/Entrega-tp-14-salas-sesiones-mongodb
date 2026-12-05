const bcrypt = require("bcryptjs");
const { Usuario } = require("../modelos/usuario");

// Crea un error propio y le adjunta "estadoAuth" (400, 401, 409) para que
// el controlador/manejador de auth sepa qué código HTTP devolver sin repetir lógica.
function rechazar(estado, mensaje) {
  const error = new Error(mensaje);
  error.estadoAuth = estado;
  throw error;
}

// Valida y normaliza lo que llega desde el body (web o API).
// Se usa tanto en registro como en login para aplicar exactamente las mismas reglas.
function leerCredenciales(datos) {
  // Evita que nos manden objetos/arrays en vez de strings (defensa ante consultas raras).
  if (typeof datos?.email !== "string" || typeof datos?.clave !== "string") {
    rechazar(400, "Completá email y contraseña con texto.");
  }

  // Normalizamos el email (sin espacios extremos y en minúsculas) para evitar
  // cuentas duplicadas por mayúsculas/espacios. La clave NO se toca (ni trim ni lowerCase).
  const email = datos.email.trim().toLowerCase();
  const clave = datos.clave;

  // Chequeo básico de largo y formato de email -> 400 si no cumple.
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    rechazar(400, "Revisá el formato del email.");
  }

  // Mínimo 12 caracteres y control de 72 bytes (límite real de bcrypt, que no siempre
  // coincide con la cantidad de caracteres si hay tildes/emojis).
  if (clave.length < 12 || bcrypt.truncates(clave)) {
    rechazar(
      400,
      "La contraseña debe tener al menos 12 caracteres y no superar 72 bytes.",
    );
  }

  return { email, clave };
}

// Proyección segura: devuelve solo id y email. Nunca expone claveHash ni la clave original.
function usuarioPublico(usuario) {
  return { id: usuario.id, email: usuario.email };
}

// Registra una cuenta nueva: valida, hashea la contraseña y guarda en MongoDB.
async function registrar(datos) {
  const { email, clave } = leerCredenciales(datos);

  // Genera el hash con factor de costo 12 (incluye sal aleatoria adentro del hash).
  // No guardamos la contraseña en texto plano.
  const claveHash = await bcrypt.hash(clave, 12);

  try {
    const usuario = await Usuario.create({ email, claveHash });
    return usuarioPublico(usuario);
  } catch (error) {
    // Código 11000 en MongoDB = violación de índice único (email ya registrado) -> 409.
    if (error.code === 11000) {
      rechazar(
        409,
        "No se pudo registrar ese email. Usá otro o iniciá sesión.",
      );
    }
    // Cualquier otro error inesperado (ej. caída de conexión) sigue hacia el manejador general.
    throw error;
  }
}

// Verifica credenciales para iniciar sesión (no crea la sesión por sí sola; eso va en el controlador).
async function autenticar(datos) {
  const { email, clave } = leerCredenciales(datos);

  // Como claveHash tiene `select: false` en el esquema, acá lo pedimos explícitamente con `+`.
  const usuario = await Usuario.findOne({ email }).select("+claveHash");

  // Si no existe el usuario, respondemos 401 con mensaje genérico (no revelamos si el email existe).
  if (!usuario) {
    rechazar(401, "Email o contraseña incorrectos.");
  }

  // Compara la clave plana recibida contra el hash guardado (usa la sal y costo del hash).
  const coincide = await bcrypt.compare(clave, usuario.claveHash);

  // Si no coincide, devolvemos el mismo 401 genérico por seguridad.
  if (!coincide) {
    rechazar(401, "Email o contraseña incorrectos.");
  }

  return usuarioPublico(usuario);
}

module.exports = { registrar, autenticar };
