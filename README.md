# 🏢 Syndic Résidence ARIHA

Application web de gestion de copropriété — React + Supabase + Vercel.

---

## 🚀 DÉPLOIEMENT EN 3 ÉTAPES

---

### ÉTAPE 1 — Configurer Supabase (base de données)

1. Allez sur **https://supabase.com** → Créer un compte gratuit
2. Cliquez **"New Project"** → Donnez un nom (ex: `syndic-ariha`) → Choisissez une région proche (ex: Europe West)
3. Attendez que le projet se crée (~1 minute)
4. Dans le menu gauche, cliquez **"SQL Editor"**
5. Copiez le contenu du fichier **`supabase_schema.sql`** et collez-le → Cliquez **"Run"**
6. Récupérez vos clés :
   - Menu gauche → **"Project Settings"** → **"API"**
   - Copiez **"Project URL"** → c'est votre `SUPABASE_URL`
   - Copiez **"anon public"** → c'est votre `SUPABASE_ANON_KEY`

---

### ÉTAPE 2 — Mettre le code sur GitHub

1. Allez sur **https://github.com** → Créer un compte si besoin
2. Cliquez **"New repository"** → Nom: `syndic-ariha` → **Private** → Créer
3. Sur votre ordinateur, ouvrez un terminal dans le dossier du projet :

```bash
git init
git add .
git commit -m "Initial commit - Syndic ARIHA"
git branch -M main
git remote add origin https://github.com/VOTRE_USERNAME/syndic-ariha.git
git push -u origin main
```

---

### ÉTAPE 3 — Déployer sur Vercel

1. Allez sur **https://vercel.com** → Créer un compte (connectez avec GitHub)
2. Cliquez **"New Project"** → Importez le repo `syndic-ariha`
3. Avant de déployer, ajoutez les variables d'environnement :
   - Cliquez **"Environment Variables"**
   - Ajoutez : `REACT_APP_SUPABASE_URL` = votre URL Supabase
   - Ajoutez : `REACT_APP_SUPABASE_ANON_KEY` = votre clé Supabase
4. Cliquez **"Deploy"** → Attendez ~2 minutes
5. Votre app est en ligne ! Vercel vous donne une URL type : `https://syndic-ariha.vercel.app`

---

## 📱 Installer sur mobile (comme une vraie app)

**iPhone (Safari) :**
1. Ouvrez l'URL dans Safari
2. Appuyez sur l'icône Partager (carré avec flèche)
3. → "Sur l'écran d'accueil"

**Android (Chrome) :**
1. Ouvrez l'URL dans Chrome
2. Menu (3 points) → "Ajouter à l'écran d'accueil"

---

## 🔧 Développement local

```bash
# 1. Installez les dépendances
npm install

# 2. Créez votre fichier .env
cp .env.example .env
# Éditez .env avec vos vraies clés Supabase

# 3. Lancez l'app
npm start
# → Ouvrez http://localhost:3000
```

---

## 📁 Structure du projet

```
syndic-ariha/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Icon.js       # Icônes SVG
│   │   ├── UI.js         # Composants partagés (Modal, Boutons, Inputs...)
│   │   └── Charts.js     # Graphiques (BarChart, DonutChart)
│   ├── hooks/
│   │   └── useData.js    # Hooks Supabase (CRUD générique)
│   ├── pages/
│   │   ├── Dashboard.js
│   │   ├── Copropietaires.js
│   │   ├── Cotisations.js
│   │   └── Depenses.js
│   ├── supabase.js       # Client Supabase
│   ├── App.js            # App principale + navigation
│   └── index.js
├── supabase_schema.sql   # Script SQL à exécuter dans Supabase
├── .env.example          # Template variables d'environnement
├── vercel.json           # Configuration Vercel
└── package.json
```

---

## 🗄️ Tables Supabase

| Table | Description |
|-------|-------------|
| `copropietaires` | Appartements et propriétaires |
| `cotisations` | Cotisations annuelles (montant/année) |
| `paiements` | Paiements effectués par copropriétaire |
| `depenses` | Dépenses et charges de la résidence |

---

## ✅ Fonctionnalités

- 📊 Dashboard avec statistiques et graphiques
- 👥 Gestion des copropriétaires (CRUD)
- 💰 Suivi des cotisations et paiements
- 💸 Gestion des dépenses par catégorie
- 📥 Export CSV
- 📱 Interface mobile-first responsive
- 💾 Données sauvegardées dans Supabase
