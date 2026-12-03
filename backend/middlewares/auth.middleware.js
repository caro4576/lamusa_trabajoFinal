import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Usuario from "../models/usuario.js";

// Clave secreta utilizada para verificar los tokens
const ADMIN_AUTH_SECRET = process.env.ADMIN_AUTH_SECRET;

// Obtiene una cookie por su nombre desde la petición HTTP
function obtenerCookie(req, nombre) {
  const cookies = req.headers.cookie || "";

  for (const parte of cookies.split(";")) {
    const [clave, ...valor] = parte.trim().split("=");

    if (clave === nombre) {
      try {
        return decodeURIComponent(valor.join("="));
      } catch {
        return null;
      }
    }
  }

  return null;
}

// Verifica la autenticación del usuario
export async function requireAuth(req, res, next) {
  const token = obtenerCookie(req, "__Host-LaMusaAdmin");

  if (!ADMIN_AUTH_SECRET) {
    return next(new Error("La autenticación no está configurada"));
  }

  if (!token) {
    return res.status(401).json({
      error: "No autorizado",
    });
  }

  let payload;

  // Verifica la firma y la expiración del JWT
  try {
    payload = jwt.verify(token, ADMIN_AUTH_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.status(401).json({
      error: "Token inválido o expirado",
    });
  }

  // Comprueba que el identificador del usuario sea válido
  if (
    typeof payload.sub !== "string" ||
    !mongoose.isObjectIdOrHexString(payload.sub)
  ) {
    return res.status(401).json({
      error: "No autorizado",
    });
  }

  try {
    // Consulta el usuario y sus permisos actuales en MongoDB
    const usuario = await Usuario.findById(payload.sub);

    if (!usuario) {
      return res.status(401).json({
        error: "Usuario no encontrado",
      });
    }

    // Adjunta el usuario autenticado a la petición
    req.usuario = usuario;

    next();
  } catch (error) {
    next(error);
  }
}

// Protege las rutas que requieren permisos de administrador
export function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.usuario.rol !== "admin") {
      return res.status(403).json({
        error: "Permisos insuficientes",
      });
    }

    next();
  });
}
