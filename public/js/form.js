(function () {
  "use strict";

  // ---------- Modèle de données du questionnaire ----------

  const PARTIE_A = [
    { id: 'q1_type_client', text: '1. Vous êtes :', options: [
      { value: 'Particulier', label: 'Particulier' },
      { value: 'Entreprise', label: 'Entreprise' },
    ]},
    { id: 'q2_anciennete', text: "2. Depuis combien de temps réalisez-vous des opérations d'importation ou d'exportation ?", options: [
      { value: "Moins d'un an", label: "Moins d'un an" },
      { value: 'De 1 à 3 ans', label: 'De 1 à 3 ans' },
      { value: 'Plus de 3 ans', label: 'Plus de 3 ans' },
    ]},
    { id: 'q3_frequence', text: "3. Combien d'opérations réalisez-vous en moyenne par an ?", options: [
      { value: 'Moins de 3', label: 'Moins de 3' },
      { value: 'De 3 à 10', label: 'De 3 à 10' },
      { value: 'Plus de 10', label: 'Plus de 10' },
    ]},
    { id: 'q4_interlocuteur_dedie', text: "4. Disposez-vous, chez vous, d'une personne chargée du suivi des opérations douanières ?", options: [
      { value: 'Oui', label: 'Oui' }, { value: 'Non', label: 'Non' },
    ]},
  ];

  const PARTIE_B = [
    { id: 'q5_documents_exiges', text: '5. Saviez-vous quels documents étaient exigés pour votre opération ?', options: [
      { value: 'Oui', label: 'Oui, tous' }, { value: 'En partie', label: 'En partie' }, { value: 'Non', label: 'Non' },
    ]},
    { id: 'q6_position_tarifaire', text: '6. Connaissiez-vous la position tarifaire (code du Système Harmonisé) de votre marchandise ?', options: [
      { value: 'Oui', label: 'Oui' }, { value: 'Non', label: 'Non' },
    ]},
    { id: 'q7_regime_douanier', text: "7. Saviez-vous quel régime douanier s'appliquait à votre opération (mise à la consommation, admission temporaire, transit) ?", options: [
      { value: 'Oui', label: 'Oui' }, { value: 'Non', label: 'Non' },
    ]},
    { id: 'q8_incoterm', text: '8. Connaissiez-vous l\'incoterm de votre achat et ce qu\'il met à votre charge ?', options: [
      { value: 'Oui', label: 'Oui' }, { value: 'En partie', label: 'En partie' }, { value: 'Non', label: 'Non' },
    ]},
    { id: 'q9_circuit_rouge', text: "9. Saviez-vous qu'une déclaration peut être orientée vers un contrôle physique de la marchandise (circuit rouge) ?", options: [
      { value: 'Oui', label: 'Oui' }, { value: 'Non', label: 'Non' },
    ]},
    { id: 'q10_magasinage_surestaries', text: '10. Connaissiez-vous l\'existence des frais de magasinage et de surestaries avant de recevoir votre facture ?', options: [
      { value: 'Oui', label: 'Oui' }, { value: 'Non', label: 'Non' },
    ]},
    { id: 'q11_reevaluation_valeur', text: "11. Saviez-vous que l'administration des douanes peut réévaluer la valeur que vous avez déclarée ?", options: [
      { value: 'Oui', label: 'Oui' }, { value: 'Non', label: 'Non' },
    ]},
  ];

  const PARTIE_C = [
    { id: 'q12_devis_recu', text: "12. Avez-vous reçu un devis estimatif avant le début de l'opération ?", options: [
      { value: 'Oui', label: 'Oui' }, { value: 'Non', label: 'Non' },
    ]},
    { id: 'q13_devis_explique', text: '13. Ce devis vous a-t-il été expliqué poste par poste ?', options: [
      { value: 'Oui', label: 'Oui' }, { value: 'En partie', label: 'En partie' }, { value: 'Non', label: 'Non' },
    ], showIf: s => s.q12_devis_recu === 'Oui' },
    { id: 'q14_facture_vs_devis', text: 'La facture finale a été :', options: [
      { value: 'Conforme au devis', label: 'Conforme au devis' },
      { value: 'Supérieure au devis', label: 'Supérieure au devis' },
      { value: 'Inférieure au devis', label: 'Inférieure au devis' },
    ]},
    { id: 'q15_ecart_pourcentage', text: '15. Si elle était supérieure, de combien environ par rapport au devis ?', options: [
      { value: 'Moins de 10 %', label: 'Moins de 10 %' },
      { value: 'De 10 à 20 %', label: 'De 10 à 20 %' },
      { value: 'De 20 à 30 %', label: 'De 20 à 30 %' },
      { value: 'Plus de 30 %', label: 'Plus de 30 %' },
      { value: 'Je ne sais pas', label: 'Je ne sais pas' },
    ], showIf: s => s.q14_facture_vs_devis === 'Supérieure au devis' },
    { id: 'q16_informe_evenement', text: "16. Avez-vous été informé pendant l'opération d'un événement qui allait augmenter le coût ?", options: [
      { value: 'Oui', label: 'Oui' }, { value: 'Non', label: 'Non' }, { value: 'Sans objet', label: 'Sans objet' },
    ]},
    { id: 'q17_cause_ecart', text: "17. À votre avis, à quoi l'écart était-il dû principalement ?", options: [
      { value: 'Documents manquants de ma part', label: 'Documents manquants de ma part' },
      { value: 'Contrôle douanier', label: 'Contrôle douanier' },
      { value: 'Réévaluation de la valeur', label: 'Réévaluation de la valeur' },
      { value: 'Frais de magasinage', label: 'Frais de magasinage' },
      { value: 'Je ne sais pas', label: 'Je ne sais pas' },
    ], showIf: s => s.q14_facture_vs_devis && s.q14_facture_vs_devis !== 'Conforme au devis' },
  ];

  const STEP_DEFS = [
    { key: 'mode', label: 'Introduction' },
    { key: 'A', label: 'Partie A — Identification', questions: PARTIE_A },
    { key: 'B', label: 'Partie B — Connaissance des formalités', questions: PARTIE_B },
    { key: 'C', label: 'Partie C — Le devis et l\'écart', questions: PARTIE_C },
    { key: 'D', label: 'Partie D — Votre avis' },
    { key: 'summary', label: 'Récapitulatif' },
    { key: 'result', label: 'Résultat' },
  ];

  let stepIndex = 0;
  const state = {}; // réponses en cours

  const container = document.getElementById('stepContainer');
  const rail = document.getElementById('progressRail');

  function renderRail() {
    rail.innerHTML = '';
    // On n'affiche pas l'étape "result" dans la barre de progression
    STEP_DEFS.slice(0, -1).forEach((_, i) => {
      const span = document.createElement('span');
      if (i < stepIndex) span.className = 'done';
      else if (i === stepIndex) span.className = 'active';
      span.innerHTML = '<i></i>';
      rail.appendChild(span);
    });
  }

  function visibleQuestions(list) {
    return list.filter(q => !q.showIf || q.showIf(state));
  }

  function optionHtml(q) {
    return `<div class="options" data-qid="${q.id}">` +
      q.options.map(o => `
        <label class="option ${state[q.id] === o.value ? 'selected' : ''}">
          <input type="radio" name="${q.id}" value="${escapeAttr(o.value)}" ${state[q.id] === o.value ? 'checked' : ''}>
          <span>${escapeHtml(o.label)}</span>
        </label>
      `).join('') + `</div>`;
  }

  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function escapeAttr(s) { return escapeHtml(s); }

  function attachOptionHandlers(scopeEl, questions) {
    questions.forEach(q => {
      const block = scopeEl.querySelector(`[data-qid="${q.id}"]`);
      if (!block) return;
      block.querySelectorAll('input[type=radio]').forEach(inp => {
        inp.addEventListener('change', () => {
          state[q.id] = inp.value;
          // si une question conditionnelle dépend de celle-ci, on nettoie la valeur obsolète
          block.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
          inp.closest('.option').classList.add('selected');
          renderStep(); // re-render pour révéler/masquer les questions conditionnelles
        });
      });
    });
  }

  function renderStep() {
    renderRail();
    const def = STEP_DEFS[stepIndex];
    let html = '';

    if (def.key === 'mode') {
      html = `
        <p class="step-label">Avant de commencer</p>
        <h2>Comment ce questionnaire est-il rempli ?</h2>
        <div class="mode-choice">
          <div class="mode-card ${state.mode_passation === 'en_ligne' ? 'selected' : ''}" data-mode="en_ligne">
            <h3>Le répondant remplit lui-même</h3>
            <p>Le client répond directement sur cet écran.</p>
          </div>
          <div class="mode-card ${state.mode_passation === 'enqueteur' ? 'selected' : ''}" data-mode="enqueteur">
            <h3>Saisie par un enquêteur</h3>
            <p>L'enquêteur pose les questions et saisit les réponses (face-à-face ou téléphone).</p>
          </div>
        </div>
        <div id="sousModeZone"></div>
        <div class="error-msg" id="errMsg"></div>
        <div class="nav-row">
          <span></span>
          <button class="btn-primary" id="nextBtn">Continuer</button>
        </div>
      `;
      container.innerHTML = html;

      container.querySelectorAll('.mode-card').forEach(card => {
        card.addEventListener('click', () => {
          state.mode_passation = card.dataset.mode;
          if (state.mode_passation !== 'enqueteur') delete state.sous_mode;
          renderStep();
        });
      });

      if (state.mode_passation === 'enqueteur') {
        const zone = container.querySelector('#sousModeZone');
        zone.innerHTML = `
          <div class="q">
            <div class="qtext">Mode de passation</div>
            <div class="options" data-qid="sous_mode">
              <label class="option ${state.sous_mode === 'face_a_face' ? 'selected' : ''}">
                <input type="radio" name="sous_mode" value="face_a_face" ${state.sous_mode === 'face_a_face' ? 'checked' : ''}>
                <span>Face-à-face</span>
              </label>
              <label class="option ${state.sous_mode === 'telephone' ? 'selected' : ''}">
                <input type="radio" name="sous_mode" value="telephone" ${state.sous_mode === 'telephone' ? 'checked' : ''}>
                <span>Téléphone</span>
              </label>
            </div>
          </div>`;
        zone.querySelectorAll('input[type=radio]').forEach(inp => {
          inp.addEventListener('change', () => { state.sous_mode = inp.value; });
        });
      }

      container.querySelector('#nextBtn').addEventListener('click', () => {
        const err = container.querySelector('#errMsg');
        if (!state.mode_passation) { err.textContent = 'Merci de choisir un mode.'; return; }
        if (state.mode_passation === 'enqueteur' && !state.sous_mode) { err.textContent = 'Merci de préciser face-à-face ou téléphone.'; return; }
        err.textContent = '';
        goNext();
      });
      return;
    }

    if (def.key === 'A' || def.key === 'B' || def.key === 'C') {
      const qs = visibleQuestions(def.questions);
      html = `<p class="step-label">Étape ${stepIndex} / ${STEP_DEFS.length - 2}</p><h2>${def.label}</h2>`;
      qs.forEach(q => {
        html += `<div class="q"><div class="qtext">${escapeHtml(q.text)}</div>${optionHtml(q)}</div>`;
      });
      html += `
        <div class="error-msg" id="errMsg"></div>
        <div class="nav-row">
          <button class="btn-ghost" id="backBtn">Retour</button>
          <button class="btn-primary" id="nextBtn">Continuer</button>
        </div>`;
      container.innerHTML = html;
      attachOptionHandlers(container, qs);
      container.querySelector('#backBtn').addEventListener('click', goBack);
      container.querySelector('#nextBtn').addEventListener('click', () => {
        const missing = qs.filter(q => !state[q.id]);
        if (missing.length) {
          container.querySelector('#errMsg').textContent = 'Merci de répondre à toutes les questions avant de continuer.';
          return;
        }
        goNext();
      });
      return;
    }

    if (def.key === 'D') {
      html = `
        <p class="step-label">Étape ${stepIndex} / ${STEP_DEFS.length - 2}</p>
        <h2>${def.label}</h2>
        <div class="q">
          <div class="qtext">18. Qu'est-ce qui vous aiderait à mieux anticiper le coût réel de vos opérations ?</div>
          <textarea id="q18" placeholder="Réponse libre (facultatif)">${state.q18_attente ? escapeHtml(state.q18_attente) : ''}</textarea>
        </div>
        <div class="nav-row">
          <button class="btn-ghost" id="backBtn">Retour</button>
          <button class="btn-primary" id="nextBtn">Voir le récapitulatif</button>
        </div>`;
      container.innerHTML = html;
      container.querySelector('#backBtn').addEventListener('click', goBack);
      container.querySelector('#nextBtn').addEventListener('click', () => {
        state.q18_attente = container.querySelector('#q18').value.trim();
        goNext();
      });
      return;
    }

    if (def.key === 'summary') {
      renderSummary();
      return;
    }

    if (def.key === 'result') {
      // rendu géré par submitSurvey() -> renderResult()
      return;
    }
  }

  function findLabel(list, id, value) {
    const q = list.find(q => q.id === id);
    if (!q) return value;
    const opt = q.options.find(o => o.value === value);
    return opt ? opt.label : value;
  }

  function summaryBlock(title, stepKeyToJump, list) {
    const qs = visibleQuestions(list);
    if (!qs.length) return '';
    let rows = qs.map(q => `
      <div class="summary-row">
        <span class="label">${escapeHtml(q.text.replace(/^\d+\.\s*/, ''))}</span>
        <span class="val">${escapeHtml(findLabel(list, q.id, state[q.id]) || '—')}</span>
      </div>`).join('');
    const idx = STEP_DEFS.findIndex(s => s.key === stepKeyToJump);
    return `
      <div class="summary-block">
        <h3>${title} <button class="btn-ghost" data-jump="${idx}">Modifier</button></h3>
        ${rows}
      </div>`;
  }

  function renderSummary() {
    let html = `<p class="step-label">Dernière étape</p><h2>Vérifiez vos réponses</h2>`;

    html += `
      <div class="summary-block">
        <h3>Mode de passation <button class="btn-ghost" data-jump="0">Modifier</button></h3>
        <div class="summary-row"><span class="label">Mode</span><span class="val">${state.mode_passation === 'en_ligne' ? 'En ligne' : 'Enquêteur'}</span></div>
        ${state.sous_mode ? `<div class="summary-row"><span class="label">Sous-mode</span><span class="val">${state.sous_mode === 'face_a_face' ? 'Face-à-face' : 'Téléphone'}</span></div>` : ''}
      </div>`;

    html += summaryBlock('Partie A — Identification', 'A', PARTIE_A);
    html += summaryBlock('Partie B — Connaissance des formalités', 'B', PARTIE_B);
    html += summaryBlock('Partie C — Le devis et l\'écart', 'C', PARTIE_C);

    html += `
      <div class="summary-block">
        <h3>Partie D — Votre avis <button class="btn-ghost" data-jump="4">Modifier</button></h3>
        <div class="summary-row"><span class="label">Réponse libre</span><span class="val">${state.q18_attente ? escapeHtml(state.q18_attente) : '—'}</span></div>
      </div>`;

    html += `
      <div class="error-msg" id="errMsg"></div>
      <div class="nav-row">
        <button class="btn-ghost" id="backBtn">Retour</button>
        <button class="btn-primary" id="submitBtn">Valider et envoyer</button>
      </div>`;

    container.innerHTML = html;

    container.querySelectorAll('[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => { stepIndex = parseInt(btn.dataset.jump, 10); renderStep(); });
    });
    container.querySelector('#backBtn').addEventListener('click', goBack);
    container.querySelector('#submitBtn').addEventListener('click', submitSurvey);
  }

  async function submitSurvey() {
    const btn = container.querySelector('#submitBtn');
    btn.disabled = true;
    btn.textContent = 'Envoi en cours…';
    try {
      const res = await fetch('/api/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur inconnue');
      stepIndex = STEP_DEFS.length - 1;
      renderResult(data);
    } catch (e) {
      container.querySelector('#errMsg').textContent = 'Une erreur est survenue : ' + e.message;
      btn.disabled = false;
      btn.textContent = 'Valider et envoyer';
    }
  }

  function renderResult(data) {
    renderRail();
    container.innerHTML = `
      <div class="result-hero">
        <p class="step-label">Merci pour vos réponses</p>
        <div class="result-badge badge-${data.niveau_connaissance}">${data.niveau_connaissance}</div>
        <p class="result-sub">Niveau de connaissance des formalités douanières<br>
        ${data.nb_reponses_affirmatives} réponse(s) affirmative(s) sur 7 (Partie B)</p>
      </div>
      <div class="numero-tag">Questionnaire n° ${data.numero}</div>
    `;
  }

  function goNext() { stepIndex++; renderStep(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function goBack() { stepIndex--; renderStep(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  renderStep();
})();
