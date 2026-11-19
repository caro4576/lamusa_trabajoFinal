import mongoose from "mongoose";

const obraSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: true,
  },

  categoria: {
    type: String,
    required: true,
  },

  descripcion: {
    type: String,
  },

  imagen: {
    type: String,
  },
});

const Obra = mongoose.model("Obra", obraSchema);
export default Obra;
