import { Router } from "express";
import Libro from "../models/libro.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/libros:
 *   get:
 *     summary: Obtener todos los libros
 *     tags: [Libros]
 *     responses:
 *       200:
 *         description: Lista de libros obtenida correctamente
 *       500:
 *         description: Error interno del servidor
 */
router.get("/", async (req, res) => {
  try {
    const libros = await Libro.find();
    res.json(libros);
  } catch (error) {
    res.status(500).json({
      error: "Error al obtener los libros",
    });
  }
});

/**
 * @swagger
 * /api/libros/{id}:
 *   get:
 *     summary: Obtener un libro por ID
 *     tags: [Libros]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del libro en MongoDB
 *     responses:
 *       200:
 *         description: Libro obtenido correctamente
 *       404:
 *         description: Libro no encontrado
 *       500:
 *         description: Error al obtener el libro
 */
router.get("/:id", async (req, res) => {
  try {
    const libro = await Libro.findById(req.params.id);

    if (!libro) {
      return res.status(404).json({
        error: "Libro no encontrado",
      });
    }

    res.json(libro);
  } catch (error) {
    res.status(500).json({
      error: "Error al obtener el libro",
    });
  }
});

/**
 * @swagger
 * /api/libros:
 *   post:
 *     summary: Crear un libro
 *     tags: [Libros]
 *     security:
 *       - cookieAuth: []
 *     description: Requiere permisos de administrador.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *                 example: Libro de prueba
 *               descripcion:
 *                 type: string
 *                 example: Prueba de creación desde Swagger
 *               fecha:
 *                 type: string
 *                 example: "30/11/2026"
 *               enlace:
 *                 type: string
 *                 example: "https://example.com"
 *     responses:
 *       201:
 *         description: Libro creado correctamente
 *       400:
 *         description: Error al crear el libro
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.post("/", requireAdmin, async (req, res) => {
  try {
    const { titulo, descripcion, fecha, enlace } = req.body;

    const nuevoLibro = new Libro({
      titulo,
      descripcion,
      fecha,
      enlace,
    });

    const libroGuardado = await nuevoLibro.save();

    res.status(201).json(libroGuardado);
  } catch (error) {
    res.status(400).json({
      error: "Error al crear el libro",
    });
  }
});

/**
 * @swagger
 * /api/libros/{id}:
 *   put:
 *     summary: Actualizar un libro
 *     tags: [Libros]
 *     security:
 *       - cookieAuth: []
 *     description: Requiere permisos de administrador.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del libro en MongoDB
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *                 example: Libro actualizado
 *               descripcion:
 *                 type: string
 *                 example: Descripción modificada
 *               fecha:
 *                 type: string
 *                 example: "30/11/2026"
 *               enlace:
 *                 type: string
 *                 example: "https://example.com"
 *     responses:
 *       200:
 *         description: Libro actualizado correctamente
 *       400:
 *         description: Error al actualizar el libro
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Libro no encontrado
 */
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const { titulo, descripcion, fecha, enlace } = req.body;

    const libroActualizado = await Libro.findByIdAndUpdate(
      req.params.id,
      { titulo, descripcion, fecha, enlace },
      { new: true, runValidators: true },
    );

    if (!libroActualizado) {
      return res.status(404).json({
        error: "Libro no encontrado",
      });
    }

    res.json(libroActualizado);
  } catch (error) {
    res.status(400).json({
      error: "Error al actualizar el libro",
    });
  }
});

/**
 * @swagger
 * /api/libros/{id}:
 *   delete:
 *     summary: Eliminar un libro
 *     tags: [Libros]
 *     security:
 *       - cookieAuth: []
 *     description: Requiere permisos de administrador.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del libro en MongoDB
 *     responses:
 *       200:
 *         description: Libro eliminado correctamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Libro no encontrado
 *       500:
 *         description: Error al eliminar el libro
 */
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const libroEliminado = await Libro.findByIdAndDelete(req.params.id);

    if (!libroEliminado) {
      return res.status(404).json({
        error: "Libro no encontrado",
      });
    }

    res.json({
      mensaje: "Libro eliminado correctamente",
      libro: libroEliminado,
    });
  } catch (error) {
    res.status(500).json({
      error: "Error al eliminar el libro",
    });
  }
});

export default router;
