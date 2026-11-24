import jwt from "jsonwebtoken";

// Clave secreta utilizada para verificar los tokens JWT
const ADMIN_AUTH_SECRET = process.env.ADMIN_AUTH_SECRET;

// Usuario administrador autorizado
const ADMIN_USER = process.env.ADMIN_USER;

// Obtiene una cookie por su nombre desde la petición HTTP
function obtenerCookie(req, nombre) {
  const cookies = req.headers.cookie || "";

  for (const parte of cookies.split(";")) {
    const [clave, ...valor] = parte.trim().split("=");

    if (clave === nombre) {
      return decodeURIComponent(valor.join("="));
    }
  }

  return null;
}

// Verifica que el JWT sea válido y corresponda al administrador
function tokenAdminValido(token) {
  if (!token || !ADMIN_AUTH_SECRET) return false;

  try {
    const payload = jwt.verify(token, ADMIN_AUTH_SECRET);
    return payload.sub === ADMIN_USER;
  } catch {
    return false;
  }
}

// Protege las rutas que requieren autenticación
export function requireAdmin(req, res, next) {
  const token = obtenerCookie(req, "__Host-LaMusaAdmin");

  if (!tokenAdminValido(token)) {
    return res.status(401).json({
      error: "No autorizado",
    });
  }

  next();
}