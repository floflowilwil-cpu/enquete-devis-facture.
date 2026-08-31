# Enquête — Écart devis / facture (dédouanement CHITRANS SARL)

Site de questionnaire pour le mémoire de licence de DJIEKA NGALANI Loyd Erwann
(Institut Pigier Yaoundé). Les répondants remplissent le questionnaire (en
ligne ou saisi par un enquêteur), obtiennent leur niveau de connaissance des
formalités douanières, et l'administrateur consulte les statistiques
générales avec export PDF.

## Stack

- Node.js + Express
- Base de données : SQLite (fichier local, aucun service externe à créer)
- Frontend : HTML/CSS/JS natif (aucune étape de build)
- Export PDF : PDFKit

## Lancer en local

```bash
npm install
cp .env.example .env      # puis modifie ADMIN_USER / ADMIN_PASS / SESSION_SECRET
npm start
```

Le site est disponible sur `http://localhost:3000` :
- `/` — questionnaire pour les répondants
- `/admin.html` — espace administrateur

Au premier démarrage, si aucun compte admin n'existe, un compte est créé
automatiquement avec les identifiants définis dans `.env`
(par défaut : `admin` / `ChangeMoi123!` — **à changer avant toute mise en ligne**).

## Déployer (Render, Railway, ou équivalent)

1. Pousse ce dossier sur un dépôt GitHub.
2. Sur Render/Railway : "New Web Service" → connecte le dépôt.
   - Build command : `npm install`
   - Start command : `npm start`
3. Ajoute les variables d'environnement (`ADMIN_USER`, `ADMIN_PASS`,
   `SESSION_SECRET`) dans les réglages du service — ne mets jamais `.env` sur
   GitHub.
4. ⚠️ Sur le tier gratuit de Render, le disque n'est pas garanti persistant
   entre deux déploiements : si tu redéploies le code, la base SQLite
   (`data/survey.db`) peut être réinitialisée. Pour une collecte de données
   sur plusieurs semaines, active un disque persistant (Render propose un
   "Persistent Disk" payant à petit prix), ou exporte réguliers les
   statistiques en PDF / la base en copie de sauvegarde.
5. Une fois en ligne, tu obtiens une URL du type `https://ton-service.onrender.com`
   — partageable telle quelle, ou à brancher plus tard sur un nom de domaine
   si tu en récupères un.

## Structure

```
quiz-site/
  server.js          → point d'entrée Express
  db.js               → initialisation SQLite + compte admin par défaut
  scoring.js          → règle de calcul du niveau de connaissance
  routes/
    survey.js         → soumission du questionnaire
    admin.js           → login, stats, liste, détail, export PDF
  public/
    index.html / js/form.js   → parcours répondant (multi-étapes + récap)
    admin.html / js/admin.js  → tableau de bord admin
    css/style.css              → thème bleu pétrole / jaune sable
```

## Sécurité avant mise en production

- Change `ADMIN_PASS` et `SESSION_SECRET` (ne garde jamais les valeurs par défaut).
- Sers le site en HTTPS (Render/Railway le font automatiquement).
- Pense à limiter les soumissions abusives si le lien est largement partagé
  (aucune protection anti-spam n'est incluse pour l'instant).
