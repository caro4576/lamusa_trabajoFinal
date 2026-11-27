// Gestiona las solicitudes a rutas inexistentes
export function notFound(req, res) {
  res.status(404).json({
    error: "Ruta no encontrada",
    metodo: req.method,
    ruta: req.originalUrl,
  });
}
// Centraliza el manejo de errores de la aplicación
export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  console.error(error.message);

  const status = error.status || error.statusCode || 500;

  res.status(status).json({
    error: status >= 500
      ? "Error interno del servidor"
      : error.message,
  });
}