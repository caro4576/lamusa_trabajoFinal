import { Router } from "express";
import Escritura from "../models/escritura.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/escrituras:
 *   get:
 *     summary: Obtener todas las escrituras
 *     tags: [Escrituras]
 *     parameters:
 *       - in: query
 *         name: categoria
 *         required: false
 *         schema:
 *           type: string
 *         description: Filtrar escrituras por categoría
 *         example: poema
 *     responses:
 *       200:
 *         description: Lista de escrituras obtenida correctamente
 *       400:
 *         description: Parámetro de categoría inválido
 *       500:
 *         description: Error al obtener las escrituras
 */
router.get("/", async (req, res) => {
  try {
    const { categoria } = req.query;

    if (categoria !== undefined && typeof categoria !== "string") {
      return res.status(400).json({
        error: "Categoría inválida",
      });
    }

    const filtro = categoria ? { categoria } : {};

    const escrituras = await Escritura.find(filtro);

    res.json(escrituras);
  } catch (error) {
    res.status(500).json({
      error: "Error al obtener las escrituras",
    });
  }
});

/**
 * @swagger
 * /api/escrituras/{id}:
 *   get:
 *     summary: Obtener una escritura por ID
 *     tags: [Escrituras]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la escritura en MongoDB
 *     responses:
 *       200:
 *         description: Escritura obtenida correctamente
 *       404:
 *         description: Escritura no encontrada
 *       500:
 *         description: Error al obtener la escritura
 */
router.get("/:id", async (req, res) => {
  try {
    const escritura = await Escritura.findById(req.params.id);

    if (!escritura) {
      return res.status(404).json({
        error: "Escritura no encontrada",
      });
    }

    res.json(escritura);
  } catch (error) {
    res.status(500).json({
      error: "Error al obtener la escritura",
    });
  }
});

/**
 * @swagger
 * /api/escrituras:
 *   post:
 *     summary: Crear una escritura
 *     tags: [Escrituras]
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
 *                 example: Escritura de prueba
 *               categoria:
 *                 type: string
 *                 example: poema
 *               contenido:
 *                 type: string
 *                 example: Contenido de prueba desde Swagger
 *     responses:
 *       201:
 *         description: Escritura creada correctamente
 *       400:
 *         description: Error al crear la escritura
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.post("/", requireAdmin, async (req, res) => {
  try {
    const { titulo, categoria, contenido } = req.body;

    const nuevaEscritura = new Escritura({
      titulo,
      categoria,
      contenido,
    });

    const escrituraGuardada = await nuevaEscritura.save();

    res.status(201).json(escrituraGuardada);
  } catch (error) {
    res.status(400).json({
      error: "Error al crear la escritura",
    });
  }
});

/**
 * @swagger
 * /api/escrituras/{id}:
 *   put:
 *     summary: Actualizar una escritura
 *     tags: [Escrituras]
 *     security:
 *       - cookieAuth: []
 *     description: Requiere permisos de administrador.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la escritura en MongoDB
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *                 example: Escritura actualizada
 *               categoria:
 *                 type: string
 *                 example: poema
 *               contenido:
 *                 type: string
 *                 example: Contenido actualizado desde Swagger
 *     responses:
 *       200:
 *         description: Escritura actualizada correctamente
 *       400:
 *         description: Error al actualizar la escritura
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Escritura no encontrada
 */
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const { titulo, categoria, contenido } = req.body;

    const escrituraActualizada = await Escritura.findByIdAndUpdate(
      req.params.id,
      { titulo, categoria, contenido },
      { new: true, runValidators: true },
    );

    if (!escrituraActualizada) {
      return res.status(404).json({
        error: "Escritura no encontrada",
      });
    }

    res.json(escrituraActualizada);
  } catch (error) {
    res.status(400).json({
      error: "Error al actualizar la escritura",
    });
  }
});

/**
 * @swagger
 * /api/escrituras/{id}:
 *   delete:
 *     summary: Eliminar una escritura
 *     tags: [Escrituras]
 *     security:
 *       - cookieAuth: []
 *     description: Requiere permisos de administrador.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la escritura en MongoDB
 *     responses:
 *       200:
 *         description: Escritura eliminada correctamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Escritura no encontrada
 *       500:
 *         description: Error al eliminar la escritura
 */
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const escrituraEliminada = await Escritura.findByIdAndDelete(req.params.id);

    if (!escrituraEliminada) {
      return res.status(404).json({
        error: "Escritura no encontrada",
      });
    }

    res.json({
      mensaje: "Escritura eliminada correctamente",
      escritura: escrituraEliminada,
    });
  } catch (error) {
    res.status(500).json({
      error: "Error al eliminar la escritura",
    });
  }
});

export default router;
