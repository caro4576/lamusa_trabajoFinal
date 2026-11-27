import { Router } from "express";
import mongoose from "mongoose";
import Obra from "../models/obra.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";


const router = Router();
// GET /api/obras
// Obtiene todas las obras de MongoDB.
// Devuelve sus datos sin cargar las imágenes completas en Base64.
// El campo tieneImagen indica si la obra tiene una imagen guardada.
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

// GET /api/obras/:id
// Busca una obra específica mediante el ID recibido en req.params.
// Si la encuentra, devuelve sus datos sin incluir la imagen en Base64.
// Si no existe, responde con un error 404.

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
// POST /api/obras
router.post("/", requireAdmin, async (req, res) => {
  try {
    const obra = await Obra.create(req.body);
    res.status(201).json(obra);
  } catch (error) {
    res.status(400).json({ error: "Error al crear la obra" });
  }
});

// PUT /api/obras/:id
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

// DELETE /api/obras/:id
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