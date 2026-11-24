
import "dotenv/config";
import mongoose from "mongoose";
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { requireAdmin } from "./middlewares/auth.middleware.js";
import escriturasRoutes from "./routes/escrituras.routes.js";
import perfilRoutes from "./routes/perfil.routes.js";
import obrasRoutes from "./routes/obras.routes.js";

import Obra from "./models/obra.js";


import librosRoutes from "./routes/libros.routes.js";


const app = express();

const ADMIN_USER = process.env.ADMIN_USER;
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;
const ADMIN_AUTH_SECRET = process.env.ADMIN_AUTH_SECRET;
const ADMIN_SESSION_MS = 8 * 60 * 60 * 1000;

function crearTokenAdmin(usuario) {
  return jwt.sign({ sub: usuario }, ADMIN_AUTH_SECRET, {
    expiresIn: Math.floor(ADMIN_SESSION_MS / 1000),
  });
}

app.use(express.json({ limit: "8mb" }));
app.use("/api/libros", librosRoutes);
app.use("/api/escrituras", escriturasRoutes);
app.use("/api/perfil", perfilRoutes);
app.use("/api/obras", obrasRoutes);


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
    console.log("Base de datos:", mongoose.connection.name);
  })
  .catch((error) => {
    console.error("Error al conectar con MongoDB:", error);
  });

app.get("/", (req, res) => {
  res.send("Backend de La Musa funcionando");
});

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
