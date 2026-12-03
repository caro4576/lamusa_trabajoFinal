import Usuario from "../models/usuario.js";

// Crea el administrador inicial si todavía no existe
export async function crearAdminInicial() {
  const usuario = process.env.ADMIN_USER;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;

  // Comprueba que las credenciales estén configuradas
  if (!usuario || !passwordHash) {
    throw new Error("Faltan las credenciales del administrador");
  }

  // Busca el administrador en MongoDB
  const adminExistente = await Usuario.findOne({ usuario });

  // Si ya existe, evita crear un usuario duplicado
  if (adminExistente) {
    if (adminExistente.rol !== "admin") {
      throw new Error("El usuario inicial no tiene rol de administrador");
    }

    return;
  }

  // Guarda el administrador con su contraseña previamente hasheada
  await Usuario.create({
    usuario,
    passwordHash,
    rol: "admin",
  });

  console.log("Administrador inicial creado correctamente");
}
