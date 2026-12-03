import { Router } from "express";
import Perfil from "../models/perfil.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";

const router = Router();

/**
 * @swagger
 * /api/perfil:
 *   get:
 *     summary: Obtener el perfil
 *     tags: [Perfil]
 *     description: Obtiene el perfil existente o crea uno inicial si no existe.
 *     responses:
 *       200:
 *         description: Perfil obtenido correctamente
 *       500:
 *         description: Error al obtener el perfil
 */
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

/**
 * @swagger
 * /api/perfil:
 *   put:
 *     summary: Actualizar el perfil
 *     tags: [Perfil]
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
 *               eyebrow:
 *                 type: string
 *                 example: Sobre el artista
 *               titulo:
 *                 type: string
 *                 example: La Musa Incarnata
 *               statement:
 *                 type: string
 *                 example: Declaración artística
 *               texto1:
 *                 type: string
 *                 example: Primer párrafo
 *               texto2:
 *                 type: string
 *                 example: Segundo párrafo
 *               texto3:
 *                 type: string
 *                 example: Tercer párrafo
 *     responses:
 *       200:
 *         description: Perfil actualizado correctamente
 *       400:
 *         description: Error al actualizar el perfil
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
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
