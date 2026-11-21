
import "dotenv/config";
import mongoose from "mongoose";
import express from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Obra from "./models/obra.js";
import Escritura from "./models/escritura.js";
import Libro from "./models/libro.js";
import Perfil from "./models/perfil.js";

import librosRoutes from "./routes/libros.routes.js";

const app = express();

const ADMIN_USER = process.env.ADMIN_USER;
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;
const ADMIN_AUTH_SECRET = process.env.ADMIN_AUTH_SECRET;
const ADMIN_SESSION_MS = 8 * 60 * 60 * 1000;

function base64url(value) {
  return Buffer.from(value).toString("base64url");
}

function crearTokenAdmin(usuario) {
  return jwt.sign({ sub: usuario }, ADMIN_AUTH_SECRET, {
    expiresIn: Math.floor(ADMIN_SESSION_MS / 1000),
  });
}
function obtenerCookie(req, nombre) {
  const cookies = req.headers.cookie || "";

  for (const parte of cookies.split(";")) {
    const [clave, ...valor] = parte.trim().split("=");

    if (clave === nombre) {
      return decodeURIComponent(valor.join("="));
    }
  }

  return null;
}

function tokenAdminValido(token) {
  if (!token || !ADMIN_AUTH_SECRET) return false;

  try {
    const payload = jwt.verify(token, ADMIN_AUTH_SECRET);
    return payload.sub === ADMIN_USER;
  } catch {
    return false;
  }
}
function adminAutenticado(req) {
  return tokenAdminValido(obtenerCookie(req, "__Host-LaMusaAdmin"));
}

function requireAdmin(req, res, next) {
  if (!adminAutenticado(req)) {
    return res.status(401).json({ error: "No autorizado" });
  }

  next();
}

app.use(express.json({ limit: "8mb" }));
app.use("/api/libros", librosRoutes);

app.post("/api/login", async (req, res) => {
if (!ADMIN_USER || !ADMIN_PASSWORD_HASH || !ADMIN_AUTH_SECRET) {
  return res.status(500).json({
    error: "El acceso del administrador no está configurado en el servidor.",
  });
}

  const { usuario, password } = req.body;

  const usuarioCorrecto = typeof usuario === "string" && usuario === ADMIN_USER;

 const passwordCorrecta =
   typeof password === "string" &&
   typeof ADMIN_PASSWORD_HASH === "string" &&
    (await bcrypt.compare(password, ADMIN_PASSWORD_HASH));
  
  if (!usuarioCorrecto || !passwordCorrecta) {
    return res.status(401).json({
      error: "Usuario o contraseña incorrectos.",
    });
  }

  const token = crearTokenAdmin(usuario);

  res.setHeader(
    "Set-Cookie",
    `__Host-LaMusaAdmin=${token}; Max-Age=${ADMIN_SESSION_MS / 1000}; Path=/; HttpOnly; Secure; SameSite=Strict`,
  );

  res.json({ ok: true });
});

app.post("/api/logout",(req, res) => {
  res.setHeader(
    "Set-Cookie",
    "__Host-LaMusaAdmin=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict",
  );

  res.json({ ok: true });
});
const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/la_musa")
  .then(() => {
    console.log("MongoDB conectado correctamente");
  })
  .catch((error) => {
    console.error("Error al conectar con MongoDB:", error);
  });

app.get("/", (req, res) => {
  res.send("Backend de La Musa funcionando");
});

app.get("/api/obras", async (req, res) => {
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
    res.status(500).json({
      mensaje: "Error al obtener las obras",
      error: error.message,
    });
  }
});
app.get("/api/obras/:id/imagen", async (req, res) => {
  try {
    const obra = await Obra.findById(req.params.id).select("imagen");

    if (!obra || !obra.imagen) {
      return res.status(404).json({ mensaje: "Imagen no encontrada" });
    }

    const coincidencia = obra.imagen.match(
      /^data:(image\/[^;]+);base64,(.+)$/s,
    );

    if (!coincidencia) {
      return res.status(422).json({ mensaje: "Formato de imagen no válido" });
    }

    const [, tipoMime, contenidoBase64] = coincidencia;
    const imagenBuffer = Buffer.from(contenidoBase64, "base64");

    res.setHeader("Content-Type", tipoMime);
    res.setHeader("Content-Disposition", "inline");
    res.setHeader("Cache-Control", "public, max-age=3600, must-revalidate");
    res.send(imagenBuffer);
  } catch (error) {
    res.status(400).json({
      mensaje: "No se pudo obtener la imagen",
      error: error.message,
    });
  }
});

app.get("/api/obras/:id", async (req, res) => {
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
      return res.status(404).json({
        mensaje: "Obra no encontrada",
      });
    }

    res.json(obras[0]);
  } catch (error) {
    res.status(400).json({
      mensaje: "ID de obra no válido",
      error: error.message,
    });
  }
});

app.post("/api/obras", requireAdmin, async (req, res) => {
  console.log("DATOS RECIBIDOS:", req.body);
  try {
    const nuevaObra = await Obra.create(req.body);

    res.status(201).json(nuevaObra);
  } catch (error) {
    res.status(400).json({
      mensaje: "Error al crear la obra",
      error: error.message,
    });
  }
});
app.put("/api/obras/:id", requireAdmin, async (req, res) => {
  try {
    const obraActualizada = await Obra.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );

    if (!obraActualizada) {
      return res.status(404).json({
        mensaje: "Obra no encontrada",
      });
    }

    res.json(obraActualizada);
  } catch (error) {
    res.status(400).json({
      mensaje: "Error al actualizar la obra",
      error: error.message,
    });
  }
});
app.delete("/api/obras/:id", requireAdmin, async (req, res) => {
  try {
    const obraEliminada = await Obra.findByIdAndDelete(req.params.id);

    if (!obraEliminada) {
      return res.status(404).json({
        mensaje: "Obra no encontrada",
      });
    }

    res.json({
      mensaje: "Obra eliminada correctamente",
      obra: obraEliminada,
    });
  } catch (error) {
    res.status(400).json({
      mensaje: "Error al eliminar la obra",
      error: error.message,
    });
  }
});
// ===============================
// PERFIL DEL ARTISTA
// ===============================

app.get("/api/perfil", async (req, res) => {
  try {
    let perfil = await Perfil.findOne();

    if (!perfil) {
      perfil = new Perfil();
      await perfil.save();
    }

    res.json(perfil);
  } catch (error) {
    res.status(500).json({
      error: "Error al obtener el perfil",
    });
  }
});

app.put("/api/perfil", requireAdmin, async (req, res) => {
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
    res.status(400).json({
      error: "Error al actualizar el perfil",
    });
  }
});

// ===============================
// CRUD DE ESCRITURAS
// ===============================

// GET todas las escrituras
app.get("/api/escrituras", async (req, res) => {
  try {
    const escrituras = await Escritura.find();
    res.json(escrituras);
  } catch (error) {
    res.status(500).json({
      error: "Error al obtener las escrituras",
    });
  }
});

// GET una escritura por ID
app.get("/api/escrituras/:id", async (req, res) => {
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

// POST crear escritura
app.post("/api/escrituras", requireAdmin, async (req, res) => {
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

// PUT editar escritura
app.put("/api/escrituras/:id", requireAdmin, async (req, res) => {
  try {
    const { titulo, categoria, contenido } = req.body;

    const escrituraActualizada = await Escritura.findByIdAndUpdate(
      req.params.id,
      {
        titulo,
        categoria,
        contenido,
      },
      {
        new: true,
        runValidators: true,
      },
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

// DELETE eliminar escritura
app.delete("/api/escrituras/:id", requireAdmin, async (req, res) => {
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

// POST crear libro
app.post("/api/libros", requireAdmin, async (req, res) => {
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

// PUT editar libro
app.put("/api/libros/:id", requireAdmin, async (req, res) => {
  try {
    const { titulo, descripcion, fecha, enlace } = req.body;

    const libroActualizado = await Libro.findByIdAndUpdate(
      req.params.id,
      {
        titulo,
        descripcion,
        fecha,
        enlace,
      },
      {
        new: true,
        runValidators: true,
      },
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

// DELETE eliminar libro
app.delete("/api/libros/:id", requireAdmin, async (req, res) => {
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
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
