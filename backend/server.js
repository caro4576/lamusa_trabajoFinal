// Dependencias externas
import "dotenv/config";
import mongoose from "mongoose";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";
import { crearAdminInicial } from "./config/admin.js";

// Routers de la API
import librosRoutes from "./routes/libros.routes.js";
import escriturasRoutes from "./routes/escrituras.routes.js";
import perfilRoutes from "./routes/perfil.routes.js";
import obrasRoutes from "./routes/obras.routes.js";
import authRoutes from "./routes/auth.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";

// Middlewares generales
import { notFound, errorHandler } from "./middlewares/error.middleware.js";

// Configuración del servidor
const app = express();
const PORT = process.env.PORT || 3000;

// Configura los encabezados HTTP de seguridad
app.use(helmet());

// Procesamiento de solicitudes JSON
app.use(express.json({ limit: "8mb" }));

// Documentación interactiva de la API
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Registro de rutas de la API
app.use("/api", authRoutes);
app.use("/api/libros", librosRoutes);
app.use("/api/escrituras", escriturasRoutes);
app.use("/api/perfil", perfilRoutes);
app.use("/api/obras", obrasRoutes);

// Ruta principal
app.get("/", (req, res) => {
  res.send("Backend de La Musa funcionando");
});

app.use("/api/usuarios", usuariosRoutes);
// Manejo de rutas inexistentes
app.use(notFound);
app.use(errorHandler);

// Inicia el servidor únicamente si MongoDB está disponible
async function iniciarServidor() {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/la_musa",
    );

    console.log("MongoDB conectado correctamente");
    console.log("Base de datos:", mongoose.connection.name);

    // Verifica que exista el administrador inicial
    await crearAdminInicial();

    app.listen(PORT, () => {
      console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error al conectar con MongoDB:", error.message);
    process.exit(1);
  }
}

iniciarServidor();
