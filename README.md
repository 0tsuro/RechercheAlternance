# Recherche d'Alternance - Node.js + MongoDB

Application de gestion des candidatures d'alternance déployée sur Vercel.

## Installation

1. Clonez le projet :

```bash
git clone <votre-repo>
cd RechercheAlternance-Node
```

2. Installez les dépendances :

```bash
npm install
```

3. Créez un fichier `.env` basé sur `.env.example` :

```bash
cp .env.example .env
```

4. Configurez votre MongoDB URI dans `.env`

## MongoDB Gratuit

1. Allez sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Créez un compte gratuit
3. Créez un cluster gratuit (M0)
4. Obtenez votre connexion string
5. Remplacez dans `.env` :

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/recherche_alternance
```

## Lancer en local

```bash
npm run dev
```

Puis allez sur http://localhost:3000

## Déployer sur Vercel

### Option 1 : Via GitHub (Recommandé)

1. Poussez votre code sur GitHub :

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/votre-username/recherche-alternance.git
git push -u origin main
```

2. Sur Vercel.com :

   - Connectez-vous avec GitHub
   - Cliquez sur "New Project"
   - Sélectionnez votre repo
   - Vercel détecte automatiquement la config

3. Ajouter la variable d'environnement :

   - Dans les settings du projet → Environment Variables
   - Ajoutez `MONGODB_URI` avec votre URI MongoDB

4. Cliquez sur "Deploy"

### Option 2 : CLI Vercel

```bash
npm install -g vercel
vercel
```

## Structure

```
├── index.js           # Serveur Express principal
├── models/
│   └── Candidature.js # Schéma MongoDB
├── public/
│   └── style.css      # Styles CSS
├── package.json
├── .env.example
└── vercel.json        # Configuration Vercel
```

## Fonctionnalités

✅ Ajouter une candidature
✅ Modifier une candidature
✅ Supprimer une candidature
✅ Filtrer par statut (ROUGE, JAUNE, VERT)
✅ Marquer entretien/réponse
✅ Ajouter des notes
✅ Interface responsive

Enjoy! 🚀
