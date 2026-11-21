import { Router } from "express";
import Libro from "../models/libro.js";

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














export default router;
