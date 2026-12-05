// Middleware para exigir que el usuario haya iniciado sesión
// Si no lo hizo, redirige a la página de login
// Si la petición es a la API, devuelve un error 401 en lugar de redirigir
function exigirSesion(req, res, next) {
// Si el usuario ya inició sesión, continúa con la siguiente función
// Si no, verifica si la petición es a la API o a una página web
// Si es a la API, devuelve un error 401
// Si es a una página web, redirige a la página de login
// La función next() se llama para continuar con la siguiente función en la cadena de middleware
// La función res.redirect() se llama para redirigir al usuario a la página de login 
// La función res.status() se llama para establecer el código de estado HTTP de la respuesta
// La función res.json() se llama para enviar una respuesta JSON al cliente
// La función req.originalUrl se utiliza para obtener la URL original de la petición
// La función req.session.usuario se utiliza para verificar si el usuario ha iniciado sesión
// La función req.session se utiliza para acceder a la sesión del usuario
// La función res.redirect() se utiliza para redirigir al usuario a otra URL   

  if (req.session.usuario) return next();
  if (req.originalUrl.startsWith("/api/")) {
    return res
      .status(401)
      .json({ error: "Iniciá sesión para modificar datos." });
  }
  return res.redirect(303, "/auth/login");
}
module.exports = { exigirSesion };
