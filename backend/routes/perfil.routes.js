import { Router } from "express";
import Perfil from "../models/perfil.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";


const router = Router();

// GET /api/perfil - Obtener el perfil
router.get("/", async (req, res) => {
  try {
    let perfil = await Perfil.findOne();

    if (!perfil) {
      perfil = new Perfil();
      await perfil.save();
    }

    res.json(perfil);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener el perfil" });
  }
});

// PUT /api/perfil - Actualizar el perfil
router.put("/", requireAdmin, async (req, res) => {
  try {
    const { eyebrow, titulo, statement, texto1, texto2, texto3 } = req.body;

    const perfil = await Perfil.findOneAndUpdate(
      {},
      { eyebrow, titulo, statement, texto1, texto2, texto3 },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    res.json(perfil);
  } catch (error) {
    res.status(400).json({ error: "Error al actualizar el perfil" });
  }
});

export default router;
