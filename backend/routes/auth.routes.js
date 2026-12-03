import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import Usuario from "../models/usuario.js";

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

// Clave secreta para firmar los tokens
const ADMIN_AUTH_SECRET = process.env.ADMIN_AUTH_SECRET;

// Duración de la sesión: 8 horas
const ADMIN_SESSION_MS = 8 * 60 * 60 * 1000;

// Genera un JWT con el identificador y el rol del usuario
function crearToken(usuario) {
  return jwt.sign(
    {
      sub: usuario._id.toString(),
      rol: usuario.rol,
    },
    ADMIN_AUTH_SECRET,
    {
      algorithm: "HS256",
      expiresIn: Math.floor(ADMIN_SESSION_MS / 1000),
    },
  );
}

/**
 * @swagger
 * /api/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Autenticación]
 *     description: Valida las credenciales en MongoDB y almacena el JWT en una cookie HTTPOnly.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - usuario
 *               - password
 *             properties:
 *               usuario:
 *                 type: string
 *                 example: administrador
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Inicio de sesión correcto
 *       400:
 *         description: Datos de acceso inválidos
 *       401:
 *         description: Usuario o contraseña incorrectos
 *       429:
 *         description: Demasiados intentos de inicio de sesión
 *       500:
 *         description: Error interno del servidor
 */
router.post("/login", loginLimiter, async (req, res) => {
  if (!ADMIN_AUTH_SECRET) {
    return res.status(500).json({
      error: "La autenticación no está configurada",
    });
  }

  const { usuario, password } = req.body ?? {};

  // Valida los datos recibidos
  if (
    typeof usuario !== "string" ||
    typeof password !== "string" ||
    !usuario.trim() ||
    !password
  ) {
    return res.status(400).json({
      error: "Datos de acceso inválidos",
    });
  }

  // Busca al usuario incluyendo el hash de su contraseña
  const usuarioEncontrado = await Usuario.findOne({
    usuario: usuario.trim(),
  }).select("+passwordHash");

  // Verifica que el usuario exista y la contraseña sea correcta
  if (
    !usuarioEncontrado ||
    !(await bcrypt.compare(password, usuarioEncontrado.passwordHash))
  ) {
    return res.status(401).json({
      error: "Usuario o contraseña incorrectos",
    });
  }

  const token = crearToken(usuarioEncontrado);

  // Almacena el JWT en una cookie protegida
  res.setHeader(
    "Set-Cookie",
    `__Host-LaMusaAdmin=${token}; Max-Age=${ADMIN_SESSION_MS / 1000}; Path=/; HttpOnly; Secure; SameSite=Strict`,
  );

  // Devuelve los datos públicos del usuario autenticado
  res.json({
    ok: true,
    usuario: usuarioEncontrado.usuario,
    rol: usuarioEncontrado.rol,
  });
});

/**
 * @swagger
 * /api/logout:
 *   post:
 *     summary: Cerrar sesión
 *     tags: [Autenticación]
 *     description: Elimina la cookie de autenticación del navegador.
 *     responses:
 *       200:
 *         description: Sesión cerrada correctamente
 */
router.post("/logout", (req, res) => {
  res.setHeader(
    "Set-Cookie",
    "__Host-LaMusaAdmin=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict",
  );

  res.json({ ok: true });
});

export default router;
