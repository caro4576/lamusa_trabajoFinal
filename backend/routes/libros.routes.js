import { Router } from "express";
import Libro from "../models/libro.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";

const router = Router();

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
// Obtiene un libro de MongoDB mediante el ID recibido en la URL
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

// Crea un libro. Requiere autenticación de administrador.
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

// Actualiza un libro existente utilizando su ID.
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

// Elimina un libro utilizando su ID.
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
