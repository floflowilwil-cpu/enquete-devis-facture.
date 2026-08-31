const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'survey.db'));
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS reponses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_questionnaire TEXT UNIQUE NOT NULL,
  date_creation TEXT NOT NULL,
  mode_passation TEXT NOT NULL,        -- 'en_ligne' | 'enqueteur'
  sous_mode TEXT,                      -- 'face_a_face' | 'telephone' (si enqueteur)

  -- Partie A
  q1_type_client TEXT,
  q2_anciennete TEXT,
  q3_frequence TEXT,
  q4_interlocuteur_dedie TEXT,

  -- Partie B (Q5-Q11, comptées pour le score)
  q5_documents_exiges TEXT,
  q6_position_tarifaire TEXT,
  q7_regime_douanier TEXT,
  q8_incoterm TEXT,
  q9_circuit_rouge TEXT,
  q10_magasinage_surestaries TEXT,
  q11_reevaluation_valeur TEXT,

  -- Partie C
  q12_devis_recu TEXT,
  q13_devis_explique TEXT,
  q14_facture_vs_devis TEXT,
  q15_ecart_pourcentage TEXT,
  q16_informe_evenement TEXT,
  q17_cause_ecart TEXT,

  -- Partie D
  q18_attente TEXT,

  -- Résultat
  nb_reponses_affirmatives INTEGER,
  niveau_connaissance TEXT             -- 'Faible' | 'Moyen' | 'Élevé'
);

CREATE TABLE IF NOT EXISTS admin (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);
`);

// Create a default admin account on first run if none exists
const adminCount = db.prepare('SELECT COUNT(*) AS c FROM admin').get().c;
if (adminCount === 0) {
  const defaultUser = process.env.ADMIN_USER || 'admin';
  const defaultPass = process.env.ADMIN_PASS || 'ChangeMoi123!';
  const hash = bcrypt.hashSync(defaultPass, 10);
  db.prepare('INSERT INTO admin (username, password_hash) VALUES (?, ?)').run(defaultUser, hash);
  console.log(`[info] Compte admin créé — utilisateur: "${defaultUser}" / mot de passe: "${defaultPass}" (change-le via les variables d'environnement ADMIN_USER / ADMIN_PASS)`);
}

module.exports = db;
