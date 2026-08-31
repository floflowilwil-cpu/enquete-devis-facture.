const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const PDFDocument = require('pdfkit');
const db = require('../db');

function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  return res.status(401).json({ error: 'Non authentifié.' });
}

router.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  const admin = db.prepare('SELECT * FROM admin WHERE username = ?').get(username);
  if (!admin || !bcrypt.compareSync(password || '', admin.password_hash)) {
    return res.status(401).json({ error: 'Identifiants incorrects.' });
  }
  req.session.isAdmin = true;
  req.session.username = username;
  res.json({ ok: true });
});

router.post('/api/admin/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

router.get('/api/admin/me', (req, res) => {
  res.json({ isAdmin: !!(req.session && req.session.isAdmin) });
});

function computeStats() {
  const total = db.prepare('SELECT COUNT(*) AS c FROM reponses').get().c;

  const parNiveau = db.prepare(`
    SELECT niveau_connaissance AS niveau, COUNT(*) AS n
    FROM reponses GROUP BY niveau_connaissance
  `).all();

  const parMode = db.prepare(`
    SELECT mode_passation AS mode, COUNT(*) AS n
    FROM reponses GROUP BY mode_passation
  `).all();

  const parTypeClient = db.prepare(`
    SELECT q1_type_client AS valeur, COUNT(*) AS n
    FROM reponses GROUP BY q1_type_client
  `).all();

  const parAnciennete = db.prepare(`
    SELECT q2_anciennete AS valeur, COUNT(*) AS n
    FROM reponses GROUP BY q2_anciennete
  `).all();

  const factureVsDevis = db.prepare(`
    SELECT q14_facture_vs_devis AS valeur, COUNT(*) AS n
    FROM reponses GROUP BY q14_facture_vs_devis
  `).all();

  const causeEcart = db.prepare(`
    SELECT q17_cause_ecart AS valeur, COUNT(*) AS n
    FROM reponses WHERE q17_cause_ecart IS NOT NULL GROUP BY q17_cause_ecart
  `).all();

  const devisRecu = db.prepare(`
    SELECT q12_devis_recu AS valeur, COUNT(*) AS n
    FROM reponses GROUP BY q12_devis_recu
  `).all();

  const moyenneAffirmatives = db.prepare(`
    SELECT AVG(nb_reponses_affirmatives) AS moyenne FROM reponses
  `).get().moyenne;

  const attentes = db.prepare(`
    SELECT numero_questionnaire AS numero, q18_attente AS texte
    FROM reponses WHERE q18_attente IS NOT NULL AND TRIM(q18_attente) != ''
  `).all();

  return {
    total,
    moyenneAffirmatives: moyenneAffirmatives ? Number(moyenneAffirmatives.toFixed(2)) : 0,
    parNiveau, parMode, parTypeClient, parAnciennete,
    factureVsDevis, causeEcart, devisRecu, attentes,
  };
}

router.get('/api/admin/stats', requireAdmin, (req, res) => {
  res.json(computeStats());
});

router.get('/api/admin/reponses', requireAdmin, (req, res) => {
  const rows = db.prepare(`
    SELECT numero_questionnaire, date_creation, mode_passation, sous_mode,
           niveau_connaissance, nb_reponses_affirmatives, q1_type_client, q14_facture_vs_devis
    FROM reponses ORDER BY date_creation DESC
  `).all();
  res.json(rows);
});

router.get('/api/admin/reponses/:numero', requireAdmin, (req, res) => {
  const row = db.prepare('SELECT * FROM reponses WHERE numero_questionnaire = ?').get(req.params.numero);
  if (!row) return res.status(404).json({ error: 'Introuvable.' });
  res.json(row);
});

// --- Export PDF des statistiques ---
router.get('/api/admin/stats/pdf', requireAdmin, (req, res) => {
  const stats = computeStats();
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="statistiques_enquete.pdf"');
  doc.pipe(res);

  const dateStr = new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' });

  doc.fontSize(18).fillColor('#1a2b4c').text('Statistiques — Enquête écart devis / facture', { align: 'center' });
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor('#555').text('CHITRANS SARL — Filiale de Yaoundé', { align: 'center' });
  doc.text(`Généré le ${dateStr}`, { align: 'center' });
  doc.moveDown(1.5);

  doc.fillColor('#000').fontSize(13).text('Vue d\'ensemble', { underline: true });
  doc.moveDown(0.4);
  doc.fontSize(11);
  doc.text(`Nombre total de questionnaires collectés : ${stats.total}`);
  doc.text(`Moyenne de réponses affirmatives (Partie B, sur 7) : ${stats.moyenneAffirmatives}`);
  doc.moveDown(1);

  function section(titre, lignes) {
    doc.fontSize(13).fillColor('#1a2b4c').text(titre, { underline: true });
    doc.moveDown(0.3);
    doc.fontSize(11).fillColor('#000');
    if (lignes.length === 0) {
      doc.text('Aucune donnée.');
    } else {
      lignes.forEach(l => {
        const pct = stats.total ? ((l.n / stats.total) * 100).toFixed(1) : '0.0';
        doc.text(`• ${l.label} : ${l.n} (${pct} %)`);
      });
    }
    doc.moveDown(1);
    if (doc.y > 680) doc.addPage();
  }

  section('Niveau de connaissance des formalités douanières',
    stats.parNiveau.map(r => ({ label: r.niveau || 'Non renseigné', n: r.n })));

  section('Mode de passation',
    stats.parMode.map(r => ({ label: r.mode === 'en_ligne' ? 'En ligne' : 'Enquêteur', n: r.n })));

  section('Type de client',
    stats.parTypeClient.map(r => ({ label: r.valeur || 'Non renseigné', n: r.n })));

  section('Ancienneté dans les opérations import/export',
    stats.parAnciennete.map(r => ({ label: r.valeur || 'Non renseigné', n: r.n })));

  section('Devis estimatif reçu avant l\'opération',
    stats.devisRecu.map(r => ({ label: r.valeur || 'Non renseigné', n: r.n })));

  section('Facture finale par rapport au devis',
    stats.factureVsDevis.map(r => ({ label: r.valeur || 'Non renseigné', n: r.n })));

  section('Cause perçue de l\'écart',
    stats.causeEcart.map(r => ({ label: r.valeur || 'Non renseigné', n: r.n })));

  if (stats.attentes.length) {
    doc.fontSize(13).fillColor('#1a2b4c').text('Attentes exprimées (Q18)', { underline: true });
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor('#000');
    stats.attentes.forEach(a => {
      if (doc.y > 700) doc.addPage();
      doc.text(`[${a.numero}] ${a.texte}`);
      doc.moveDown(0.2);
    });
  }

  doc.end();
});

module.exports = router;
