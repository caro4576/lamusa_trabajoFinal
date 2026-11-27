import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit"

const router = Router();
 
// Limita los intentos fallidos de autenticación por IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    error: "Demasiados intentos de inicio de sesión. Intente más tarde.",
  },
});

// Configuración de la autenticación
const ADMIN_USER = process.env.ADMIN_USER;
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;
const ADMIN_AUTH_SECRET = process.env.ADMIN_AUTH_SECRET;

// Duración de la sesión: 8 horas
const ADMIN_SESSION_MS = 8 * 60 * 60 * 1000;

// Genera un JWT con tiempo de expiración
function crearTokenAdmin(usuario) {
  return jwt.sign({ sub: usuario }, ADMIN_AUTH_SECRET, {
    expiresIn: Math.floor(ADMIN_SESSION_MS / 1000),
  });
}

// Inicio de sesión del administrador
// Inicio de sesión del administrador
router.post("/login", loginLimiter, async (req, res) => {
  if (!ADMIN_USER || !ADMIN_PASSWORD_HASH || !ADMIN_AUTH_SECRET) {
    return res.status(500).json({
      error: "El acceso del administrador no está configurado en el servidor.",
    });
  }

  const { usuario, password } = req.body ?? {};

  const usuarioCorrecto = typeof usuario === "string" && usuario === ADMIN_USER;

  const passwordCorrecta =
    typeof password === "string" &&
    typeof ADMIN_PASSWORD_HASH === "string" &&
    (await bcrypt.compare(password, ADMIN_PASSWORD_HASH));

  if (!usuarioCorrecto || !passwordCorrecta) {
    return res.status(401).json({
      error: "Usuario o contraseña incorrectos.",
    });
  }

  const token = crearTokenAdmin(usuario);

  // Almacena el JWT en una cookie protegida
  res.setHeader(
    "Set-Cookie",
    `__Host-LaMusaAdmin=${token}; Max-Age=${ADMIN_SESSION_MS / 1000}; Path=/; HttpOnly; Secure; SameSite=Strict`,
  );

  res.json({ ok: true });
});

// Cierra la sesión eliminando la cookie de autenticación
router.post("/logout", (req, res) => {
  res.setHeader(
    "Set-Cookie",
    "__Host-LaMusaAdmin=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict",
  );

  res.json({ ok: true });
});

export default router;
