const express = require('express');
const router = express.Router();
const db = require('../db');
const { calculerNiveau } = require('../scoring');

function genererNumero() {
  const now = new Date();
  const y = now.getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `Q-${y}-${rand}-${Date.now().toString().slice(-4)}`;
}

// Soumission finale du questionnaire
router.post('/api/survey', (req, res) => {
  const r = req.body;

  const modesValides = ['en_ligne', 'enqueteur'];
  if (!modesValides.includes(r.mode_passation)) {
    return res.status(400).json({ error: 'Mode de passation invalide.' });
  }
  if (r.mode_passation === 'enqueteur' && !['face_a_face', 'telephone'].includes(r.sous_mode)) {
    return res.status(400).json({ error: 'Sous-mode enquêteur invalide.' });
  }

  const requis = ['q1_type_client','q2_anciennete','q3_frequence','q4_interlocuteur_dedie',
    'q5_documents_exiges','q6_position_tarifaire','q7_regime_douanier','q8_incoterm',
    'q9_circuit_rouge','q10_magasinage_surestaries','q11_reevaluation_valeur',
    'q12_devis_recu','q13_devis_explique','q14_facture_vs_devis','q16_informe_evenement'];
  for (const champ of requis) {
    if (!r[champ]) return res.status(400).json({ error: `Le champ ${champ} est requis.` });
  }

  const { nb, niveau } = calculerNiveau(r);
  const numero = genererNumero();

  const stmt = db.prepare(`
    INSERT INTO reponses (
      numero_questionnaire, date_creation, mode_passation, sous_mode,
      q1_type_client, q2_anciennete, q3_frequence, q4_interlocuteur_dedie,
      q5_documents_exiges, q6_position_tarifaire, q7_regime_douanier, q8_incoterm,
      q9_circuit_rouge, q10_magasinage_surestaries, q11_reevaluation_valeur,
      q12_devis_recu, q13_devis_explique, q14_facture_vs_devis, q15_ecart_pourcentage,
      q16_informe_evenement, q17_cause_ecart, q18_attente,
      nb_reponses_affirmatives, niveau_connaissance
    ) VALUES (
      @numero, @date_creation, @mode_passation, @sous_mode,
      @q1_type_client, @q2_anciennete, @q3_frequence, @q4_interlocuteur_dedie,
      @q5_documents_exiges, @q6_position_tarifaire, @q7_regime_douanier, @q8_incoterm,
      @q9_circuit_rouge, @q10_magasinage_surestaries, @q11_reevaluation_valeur,
      @q12_devis_recu, @q13_devis_explique, @q14_facture_vs_devis, @q15_ecart_pourcentage,
      @q16_informe_evenement, @q17_cause_ecart, @q18_attente,
      @nb, @niveau
    )
  `);

  try {
    stmt.run({
      numero,
      date_creation: new Date().toISOString(),
      mode_passation: r.mode_passation,
      sous_mode: r.sous_mode || null,
      q1_type_client: r.q1_type_client,
      q2_anciennete: r.q2_anciennete,
      q3_frequence: r.q3_frequence,
      q4_interlocuteur_dedie: r.q4_interlocuteur_dedie,
      q5_documents_exiges: r.q5_documents_exiges,
      q6_position_tarifaire: r.q6_position_tarifaire,
      q7_regime_douanier: r.q7_regime_douanier,
      q8_incoterm: r.q8_incoterm,
      q9_circuit_rouge: r.q9_circuit_rouge,
      q10_magasinage_surestaries: r.q10_magasinage_surestaries,
      q11_reevaluation_valeur: r.q11_reevaluation_valeur,
      q12_devis_recu: r.q12_devis_recu,
      q13_devis_explique: r.q13_devis_explique,
      q14_facture_vs_devis: r.q14_facture_vs_devis,
      q15_ecart_pourcentage: r.q15_ecart_pourcentage || null,
      q16_informe_evenement: r.q16_informe_evenement,
      q17_cause_ecart: r.q17_cause_ecart || null,
      q18_attente: r.q18_attente || null,
      nb,
      niveau,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Erreur lors de l'enregistrement." });
  }

  res.json({ numero, nb_reponses_affirmatives: nb, niveau_connaissance: niveau });
});

module.exports = router;
