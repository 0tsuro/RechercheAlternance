import mongoose from "mongoose";

const candidatureSchema = new mongoose.Schema(
  {
    entreprise: {
      type: String,
      required: true,
      trim: true,
    },
    poste: {
      type: String,
      trim: true,
      default: null,
    },
    date_candidature: {
      type: Date,
      default: null,
    },
    date_relance: {
      type: Date,
      default: null,
    },
    statut: {
      type: String,
      enum: ["ROUGE", "JAUNE", "VERT"],
      default: "ROUGE",
    },
    entretien: {
      type: Boolean,
      default: false,
    },
    reponse: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Candidature", candidatureSchema);
