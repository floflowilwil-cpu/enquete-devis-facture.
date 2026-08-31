// Règle de dépouillement (Partie B, Q5 à Q11) :
// Seule la réponse "Oui" (pas "Oui, tous" partiel, ni "En partie") compte comme affirmative.
// Q5, Q8 ont 3 options ("Oui, tous"/"Oui" / "En partie" / "Non") -> seule la valeur exacte "Oui" compte.
// 0-2 affirmatives = Faible | 3-5 = Moyen | 6-7 = Élevé

const PARTIE_B_FIELDS = [
  'q5_documents_exiges',
  'q6_position_tarifaire',
  'q7_regime_douanier',
  'q8_incoterm',
  'q9_circuit_rouge',
  'q10_magasinage_surestaries',
  'q11_reevaluation_valeur',
];

function calculerNiveau(reponses) {
  let nb = 0;
  for (const field of PARTIE_B_FIELDS) {
    if (reponses[field] === 'Oui') nb++;
  }
  let niveau;
  if (nb <= 2) niveau = 'Faible';
  else if (nb <= 5) niveau = 'Moyen';
  else niveau = 'Élevé';
  return { nb, niveau };
}

module.exports = { calculerNiveau, PARTIE_B_FIELDS };
