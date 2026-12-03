import mongoose from "mongoose";

// Define la estructura de los usuarios en MongoDB
const usuarioSchema = new mongoose.Schema(
  {
    // Nombre obligatorio y único para identificar al usuario
    usuario: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // Almacena el hash de la contraseña, nunca la contraseña original
    // Se excluye de las consultas por defecto por seguridad
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    // Determina el nivel de permiso del usuario
    // Por defecto se asigna el rol de menor privilegio
    rol: {
      type: String,
      enum: ["admin", "usuario"],
      default: "usuario",
    },
  },
  {
    // Registra automáticamente las fechas de creación y modificación
    timestamps: true,
  },
);

// Crea el modelo que permite gestionar usuarios en MongoDB
const Usuario = mongoose.model("Usuario", usuarioSchema);

export default Usuario;
