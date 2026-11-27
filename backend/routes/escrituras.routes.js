import { Router } from "express";
import Escritura from "../models/escritura.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";


const router = Router();

// Obtiene todas las escrituras
router.get("/", async (req, res) => {
  try {
    const escrituras = await Escritura.find();
    res.json(escrituras);
  } catch (error) {
    res.status(500).json({
      error: "Error al obtener las escrituras",
    });
  }
});

// Obtiene una escritura por su ID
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

// Crea una escritura (solo administrador)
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

// Actualiza una escritura existente (solo administrador)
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

// Elimina una escritura (solo administrador)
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
