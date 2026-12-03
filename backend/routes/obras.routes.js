import { Router } from "express";
import mongoose from "mongoose";
import Obra from "../models/obra.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/obras:
 *   get:
 *     summary: Obtener todas las obras
 *     tags: [Obras]
 *     description: Devuelve las obras sin cargar las imágenes completas en Base64.
 *     responses:
 *       200:
 *         description: Lista de obras obtenida correctamente
 *       500:
 *         description: Error al obtener las obras
 */
router.get("/", async (req, res) => {
  try {
    const obras = await Obra.aggregate([
      {
        $project: {
          titulo: 1,
          categoria: 1,
          descripcion: 1,
          tieneImagen: {
            $ne: [{ $ifNull: ["$imagen", ""] }, ""],
          },
        },
      },
    ]);

    res.json(obras);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener las obras" });
  }
});

/**
 * @swagger
 * /api/obras/{id}:
 *   get:
 *     summary: Obtener una obra por ID
 *     tags: [Obras]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Obra obtenida correctamente
 *       400:
 *         description: ID de obra inválido
 *       404:
 *         description: Obra no encontrada
 */
router.get("/:id", async (req, res) => {
  try {
    const obras = await Obra.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(req.params.id),
        },
      },
      {
        $project: {
          titulo: 1,
          categoria: 1,
          descripcion: 1,
          tieneImagen: {
            $ne: [{ $ifNull: ["$imagen", ""] }, ""],
          },
        },
      },
    ]);

    if (!obras.length) {
      return res.status(404).json({ error: "Obra no encontrada" });
    }

    res.json(obras[0]);
  } catch (error) {
    res.status(400).json({ error: "ID de obra inválido" });
  }
});

/**
 * @swagger
 * /api/obras:
 *   post:
 *     summary: Crear una obra
 *     tags: [Obras]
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
 *                 example: Obra de prueba
 *               categoria:
 *                 type: string
 *                 example: Ilustración
 *               descripcion:
 *                 type: string
 *                 example: Obra creada desde Swagger
 *               imagen:
 *                 type: string
 *                 description: Imagen en formato Data URL Base64
 *     responses:
 *       201:
 *         description: Obra creada correctamente
 *       400:
 *         description: Error al crear la obra
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.post("/", requireAdmin, async (req, res) => {
  try {
    const obra = await Obra.create(req.body);
    res.status(201).json(obra);
  } catch (error) {
    res.status(400).json({ error: "Error al crear la obra" });
  }
});

/**
 * @swagger
 * /api/obras/{id}:
 *   put:
 *     summary: Actualizar una obra
 *     tags: [Obras]
 *     security:
 *       - cookieAuth: []
 *     description: Requiere permisos de administrador.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *                 example: Obra actualizada
 *               categoria:
 *                 type: string
 *                 example: Ilustración
 *               descripcion:
 *                 type: string
 *                 example: Descripción actualizada
 *               imagen:
 *                 type: string
 *                 description: Imagen en formato Data URL Base64
 *     responses:
 *       200:
 *         description: Obra actualizada correctamente
 *       400:
 *         description: Error al actualizar la obra
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Obra no encontrada
 */
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const obra = await Obra.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!obra) {
      return res.status(404).json({ error: "Obra no encontrada" });
    }

    res.json(obra);
  } catch (error) {
    res.status(400).json({ error: "Error al actualizar la obra" });
  }
});

/**
 * @swagger
 * /api/obras/{id}:
 *   delete:
 *     summary: Eliminar una obra
 *     tags: [Obras]
 *     security:
 *       - cookieAuth: []
 *     description: Requiere permisos de administrador.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Obra eliminada correctamente
 *       400:
 *         description: Error al eliminar la obra
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Obra no encontrada
 */
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const obra = await Obra.findByIdAndDelete(req.params.id);

    if (!obra) {
      return res.status(404).json({ error: "Obra no encontrada" });
    }

    res.json({ mensaje: "Obra eliminada correctamente" });
  } catch (error) {
    res.status(400).json({ error: "Error al eliminar la obra" });
  }
});

/**
 * @swagger
 * /api/obras/{id}/imagen:
 *   get:
 *     summary: Obtener la imagen de una obra
 *     tags: [Obras]
 *     description: Convierte la imagen almacenada en Base64 a contenido binario.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Imagen obtenida correctamente
 *         content:
 *           image/*:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Error al obtener la imagen
 *       404:
 *         description: Imagen no encontrada
 *       422:
 *         description: Formato de imagen inválido
 */
router.get("/:id/imagen", async (req, res) => {
  try {
    const obra = await Obra.findById(req.params.id).select("imagen");

    if (!obra || !obra.imagen) {
      return res.status(404).json({ error: "Imagen no encontrada" });
    }

    const match = obra.imagen.match(/^data:(image\/[^;]+);base64,(.+)$/s);

    if (!match) {
      return res.status(422).json({
        error: "Formato de imagen inválido",
      });
    }

    const [, tipo, base64] = match;
    const imagen = Buffer.from(base64, "base64");

    res.set("Content-Type", tipo);
    res.set("Content-Disposition", "inline");
    res.set("Cache-Control", "public, max-age=3600");

    res.send(imagen);
  } catch (error) {
    res.status(400).json({ error: "Error al obtener la imagen" });
  }
});

export default router;
