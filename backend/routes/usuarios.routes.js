import { Router } from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Usuario from "../models/usuario.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/usuarios:
 *   get:
 *     summary: Obtener todos los usuarios
 *     tags: [Usuarios]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuarios
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       500:
 *         description: Error interno del servidor
 */
router.get("/", requireAdmin, async (req, res, next) => {
  try {
    const usuarios = await Usuario.find();
    res.json(usuarios);
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/usuarios:
 *   post:
 *     summary: Crear un usuario
 *     tags: [Usuarios]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [usuario, password]
 *             properties:
 *               usuario:
 *                 type: string
 *                 example: usuario_prueba
 *               password:
 *                 type: string
 *                 format: password
 *               rol:
 *                 type: string
 *                 enum: [admin, usuario]
 *                 default: usuario
 *     responses:
 *       201:
 *         description: Usuario creado correctamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       409:
 *         description: El usuario ya existe
 *       500:
 *         description: Error interno del servidor
 */
router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const { usuario, password, rol = "usuario" } = req.body ?? {};

    // Valida los datos y el rol recibido
    if (
      typeof usuario !== "string" ||
      !usuario.trim() ||
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72 ||
      !["admin", "usuario"].includes(rol)
    ) {
      return res.status(400).json({
        error: "Datos inválidos o contraseña no permitida",
      });
    }

    // Comprueba que el nombre de usuario no esté registrado
    const existente = await Usuario.findOne({
      usuario: usuario.trim(),
    });

    if (existente) {
      return res.status(409).json({
        error: "El usuario ya existe",
      });
    }

    // Genera el hash antes de guardar la contraseña
    const passwordHash = await bcrypt.hash(password, 12);

    const nuevoUsuario = await Usuario.create({
      usuario: usuario.trim(),
      passwordHash,
      rol,
    });

    // Devuelve únicamente los datos públicos
    res.status(201).json({
      _id: nuevoUsuario._id,
      usuario: nuevoUsuario.usuario,
      rol: nuevoUsuario.rol,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "El usuario ya existe",
      });
    }

    next(error);
  }
});

/**
 * @swagger
 * /api/usuarios/{id}:
 *   delete:
 *     summary: Eliminar un usuario común
 *     tags: [Usuarios]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Usuario eliminado correctamente
 *       400:
 *         description: ID inválido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Operación no permitida
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    // Valida el identificador recibido
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        error: "ID inválido",
      });
    }

    const usuario = await Usuario.findById(req.params.id);

    if (!usuario) {
      return res.status(404).json({
        error: "Usuario no encontrado",
      });
    }

    // Evita eliminar administradores
    if (usuario.rol === "admin") {
      return res.status(403).json({
        error: "No se permite eliminar administradores",
      });
    }

    await Usuario.findOneAndDelete({
      _id: req.params.id,
      rol: "usuario",
    });

    res.json({
      mensaje: "Usuario eliminado correctamente",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
