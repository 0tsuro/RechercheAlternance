import express from "express";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import Candidature from "./models/Candidature.js";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static("public"));

// MongoDB Connection
const mongoURI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/recherche_alternance";

mongoose
  .connect(mongoURI)
  .then(() => console.log("✅ MongoDB connecté"))
  .catch((err) => console.error("❌ Erreur MongoDB:", err));

// Routes

// GET - Afficher le formulaire et la liste
app.get("/", async (req, res) => {
  try {
    const editId = req.query.edit ? parseInt(req.query.edit) : null;
    const candidatures = await Candidature.find().sort({
      date_candidature: -1,
    });

    let editCandidature = null;
    if (editId) {
      editCandidature = await Candidature.findById(editId);
    }

    const html = generateHTML(candidatures, editCandidature, editId);
    res.send(html);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erreur serveur");
  }
});

// POST - Ajouter ou modifier une candidature
app.post("/save", async (req, res) => {
  try {
    const {
      id,
      entreprise,
      poste,
      date_candidature,
      date_relance,
      statut,
      entretien,
      reponse,
      notes,
    } = req.body;

    if (!entreprise || entreprise.trim() === "") {
      return res.redirect("/");
    }

    const data = {
      entreprise: entreprise.trim(),
      poste: poste?.trim() || null,
      date_candidature: date_candidature ? new Date(date_candidature) : null,
      date_relance: date_relance ? new Date(date_relance) : null,
      statut: ["ROUGE", "JAUNE", "VERT"].includes(statut) ? statut : "ROUGE",
      entretien: !!entretien,
      reponse: !!reponse,
      notes: notes?.trim() || null,
    };

    if (id) {
      // UPDATE
      await Candidature.findByIdAndUpdate(id, data);
    } else {
      // INSERT
      await Candidature.create(data);
    }

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Erreur lors de la sauvegarde");
  }
});

// POST - Supprimer une candidature
app.post("/delete", async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.redirect("/");
    }

    await Candidature.findByIdAndDelete(id);
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Erreur lors de la suppression");
  }
});

// Fonction pour générer le HTML
function generateHTML(candidatures, editCandidature = null, editId = null) {
  const formatDate = (date) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toISOString().split("T")[0];
  };

  const candidaturesHTML = candidatures
    .map((c) => {
      const isEdit =
        editCandidature && c._id.toString() === editCandidature._id.toString();

      if (isEdit) {
        return `
        <tr class="statut-${c.statut.toLowerCase()}">
          <form action="/save" method="POST">
            <input type="hidden" name="id" value="${c._id}">
            <td><input type="text" name="entreprise" required value="${escapeHtml(
              c.entreprise
            )}"></td>
            <td><input type="text" name="poste" value="${escapeHtml(
              c.poste || ""
            )}"></td>
            <td><input type="date" name="date_candidature" value="${formatDate(
              c.date_candidature
            )}"></td>
            <td><input type="date" name="date_relance" value="${formatDate(
              c.date_relance
            )}"></td>
            <td>
              <select name="statut">
                <option value="ROUGE" ${
                  c.statut === "ROUGE" ? "selected" : ""
                }>ROUGE</option>
                <option value="JAUNE" ${
                  c.statut === "JAUNE" ? "selected" : ""
                }>JAUNE</option>
                <option value="VERT" ${
                  c.statut === "VERT" ? "selected" : ""
                }>VERT</option>
              </select>
            </td>
            <td style="text-align:center;"><input type="checkbox" name="entretien" ${
              c.entretien ? "checked" : ""
            }></td>
            <td style="text-align:center;"><input type="checkbox" name="reponse" ${
              c.reponse ? "checked" : ""
            }></td>
            <td><input type="text" name="notes" value="${escapeHtml(
              c.notes || ""
            )}"></td>
            <td class="actions">
              <button type="submit">Enregistrer</button>
              <a class="btn-link" href="/">Annuler</a>
            </td>
          </form>
        </tr>
      `;
      }

      return `
      <tr class="statut-${c.statut.toLowerCase()}">
        <td>${escapeHtml(c.entreprise)}</td>
        <td>${escapeHtml(c.poste || "")}</td>
        <td>${formatDate(c.date_candidature)}</td>
        <td>${formatDate(c.date_relance)}</td>
        <td>${escapeHtml(c.statut)}</td>
        <td>${c.entretien ? "✔" : "✖"}</td>
        <td>${c.reponse ? "✔" : "✖"}</td>
        <td>${escapeHtml(c.notes || "").replace(/\n/g, "<br>")}</td>
        <td class="actions">
          <a class="btn-link" href="/?edit=${c._id}">Modifier</a>
          <form action="/delete" method="POST" style="display:inline;" onsubmit="return confirm('Supprimer cette ligne ?');">
            <input type="hidden" name="id" value="${c._id}">
            <button type="submit">Supprimer</button>
          </form>
        </td>
      </tr>
    `;
    })
    .join("");

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Recherche d'alternance</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <h1>Recherche d'alternance</h1>

  <!-- Formulaire d'ajout -->
  <form action="/save" method="POST" class="add-form">
    <div class="row">
      <label>
        Entreprise *
        <input type="text" name="entreprise" required placeholder="Ex: Brasserie X">
      </label>

      <label>
        Poste
        <input type="text" name="poste" placeholder="Ex: Développeur Web">
      </label>

      <label>
        Date candidature
        <input type="date" name="date_candidature">
      </label>

      <label>
        Relance
        <input type="date" name="date_relance">
      </label>

      <label>
        Statut
        <select name="statut">
          <option value="ROUGE">ROUGE</option>
          <option value="JAUNE">JAUNE</option>
          <option value="VERT">VERT</option>
        </select>
      </label>

      <label class="chk">
        <input type="checkbox" name="entretien">
        Entretien
      </label>

      <label class="chk">
        <input type="checkbox" name="reponse">
        Réponse
      </label>
    </div>

    <label>
      Notes
      <textarea name="notes" rows="2" placeholder="Ex: candidature via LinkedIn, relancer mardi..."></textarea>
    </label>

    <button type="submit">Ajouter</button>
  </form>

  <!-- Tableau -->
  <table>
    <thead>
      <tr>
        <th>Entreprise</th>
        <th>Poste</th>
        <th>Date candidature</th>
        <th>Relance</th>
        <th>Statut</th>
        <th>Entretien</th>
        <th>Réponse</th>
        <th>Notes</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
    ${candidaturesHTML}
    </tbody>
  </table>
</body>
</html>
  `;
}

function escapeHtml(text) {
  if (!text) return "";
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
});
