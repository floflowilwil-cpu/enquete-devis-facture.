(function () {
  "use strict";
  const app = document.getElementById('app');

  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  async function checkAuth() {
    const res = await fetch('/api/admin/me');
    const data = await res.json();
    if (data.isAdmin) renderDashboard();
    else renderLogin();
  }

  function renderLogin(errorMsg) {
    app.innerHTML = `
      <div class="login-card">
        <h1>Espace administrateur</h1>
        <p class="sub">Enquête écart devis / facture — CHITRANS SARL</p>
        <div class="field"><label>Identifiant</label><input type="text" id="u" autocomplete="username"></div>
        <div class="field"><label>Mot de passe</label><input type="password" id="p" autocomplete="current-password"></div>
        <div class="error-msg" id="err">${errorMsg ? escapeHtml(errorMsg) : ''}</div>
        <button class="btn-primary" id="loginBtn" style="width:100%;margin-top:8px;">Se connecter</button>
      </div>`;
    app.querySelector('#loginBtn').addEventListener('click', doLogin);
    app.querySelector('#p').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  }

  async function doLogin() {
    const username = app.querySelector('#u').value;
    const password = app.querySelector('#p').value;
    const res = await fetch('/api/admin/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (res.ok) renderDashboard();
    else renderLogin(data.error || 'Erreur de connexion.');
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    renderLogin();
  }

  function barSection(title, rows, total) {
    if (!rows || !rows.length) return '';
    const items = rows.map(r => {
      const label = r.niveau || r.mode || r.valeur || 'Non renseigné';
      const displayLabel = label === 'en_ligne' ? 'En ligne' : (label === 'enqueteur' ? 'Enquêteur' : label);
      const pct = total ? Math.round((r.n / total) * 100) : 0;
      return `
        <div class="bar-row">
          <div class="bar-label"><span>${escapeHtml(displayLabel)}</span><span>${r.n} (${pct}%)</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        </div>`;
    }).join('');
    return `<div class="panel"><h2>${title}</h2>${items}</div>`;
  }

  async function renderDashboard() {
    app.innerHTML = `<p style="color:#f0d9a8;">Chargement…</p>`;
    const [statsRes, listRes] = await Promise.all([
      fetch('/api/admin/stats'), fetch('/api/admin/reponses'),
    ]);
    const stats = await statsRes.json();
    const list = await listRes.json();

    app.innerHTML = `
      <div class="admin-header">
        <div>
          <h1>Tableau de bord</h1>
          <div class="sub">Enquête écart devis / facture — CHITRANS SARL</div>
        </div>
        <div>
          <a class="btn-primary" href="/api/admin/stats/pdf" style="margin-right:8px;">Exporter en PDF</a>
          <button class="btn-ghost" id="logoutBtn">Déconnexion</button>
        </div>
      </div>

      <div class="stat-grid">
        <div class="stat-tile"><div class="num">${stats.total}</div><div class="lbl">Questionnaires collectés</div></div>
        <div class="stat-tile"><div class="num">${stats.moyenneAffirmatives}</div><div class="lbl">Moy. réponses affirmatives / 7</div></div>
      </div>

      ${barSection('Niveau de connaissance', stats.parNiveau.map(r => ({ n: r.n, niveau: r.niveau })), stats.total)}
      ${barSection('Mode de passation', stats.parMode.map(r => ({ n: r.n, mode: r.mode })), stats.total)}
      ${barSection('Type de client', stats.parTypeClient.map(r => ({ n: r.n, valeur: r.valeur })), stats.total)}
      ${barSection("Ancienneté import/export", stats.parAnciennete.map(r => ({ n: r.n, valeur: r.valeur })), stats.total)}
      ${barSection('Devis reçu avant l\'opération', stats.devisRecu.map(r => ({ n: r.n, valeur: r.valeur })), stats.total)}
      ${barSection('Facture finale vs devis', stats.factureVsDevis.map(r => ({ n: r.n, valeur: r.valeur })), stats.total)}
      ${barSection('Cause perçue de l\'écart', stats.causeEcart.map(r => ({ n: r.n, valeur: r.valeur })), stats.total)}

      <div class="panel">
        <div class="toolbar"><h2 style="margin:0;">Questionnaires individuels</h2></div>
        <table class="data-table">
          <thead><tr><th>N°</th><th>Date</th><th>Mode</th><th>Type client</th><th>Facture vs devis</th><th>Niveau</th></tr></thead>
          <tbody id="listBody"></tbody>
        </table>
      </div>

      <div class="panel" id="detailPanel" style="display:none;"></div>
    `;

    app.querySelector('#logoutBtn').addEventListener('click', logout);

    const tbody = app.querySelector('#listBody');
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="color:#888;">Aucun questionnaire pour l'instant.</td></tr>`;
    } else {
      tbody.innerHTML = list.map(r => `
        <tr style="cursor:pointer;" data-numero="${escapeHtml(r.numero_questionnaire)}">
          <td>${escapeHtml(r.numero_questionnaire)}</td>
          <td>${new Date(r.date_creation).toLocaleDateString('fr-FR')}</td>
          <td>${r.mode_passation === 'en_ligne' ? 'En ligne' : 'Enquêteur'}${r.sous_mode ? ' · ' + (r.sous_mode === 'face_a_face' ? 'F2F' : 'Tél.') : ''}</td>
          <td>${escapeHtml(r.q1_type_client || '—')}</td>
          <td>${escapeHtml(r.q14_facture_vs_devis || '—')}</td>
          <td><span class="pill pill-${r.niveau_connaissance}">${r.niveau_connaissance}</span></td>
        </tr>
      `).join('');
      tbody.querySelectorAll('tr[data-numero]').forEach(tr => {
        tr.addEventListener('click', () => showDetail(tr.dataset.numero));
      });
    }
  }

  async function showDetail(numero) {
    const res = await fetch('/api/admin/reponses/' + encodeURIComponent(numero));
    const r = await res.json();
    const panel = app.querySelector('#detailPanel');
    panel.style.display = 'block';

    const fields = [
      ['Mode de passation', r.mode_passation === 'en_ligne' ? 'En ligne' : `Enquêteur (${r.sous_mode === 'face_a_face' ? 'face-à-face' : 'téléphone'})`],
      ['Type de client', r.q1_type_client], ['Ancienneté', r.q2_anciennete], ['Opérations / an', r.q3_frequence],
      ['Interlocuteur dédié', r.q4_interlocuteur_dedie],
      ['Documents exigés connus', r.q5_documents_exiges], ['Position tarifaire connue', r.q6_position_tarifaire],
      ['Régime douanier connu', r.q7_regime_douanier], ['Incoterm connu', r.q8_incoterm],
      ['Circuit rouge connu', r.q9_circuit_rouge], ['Magasinage/surestaries connus', r.q10_magasinage_surestaries],
      ['Réévaluation valeur connue', r.q11_reevaluation_valeur],
      ['Devis reçu', r.q12_devis_recu], ['Devis expliqué', r.q13_devis_explique || '—'],
      ['Facture vs devis', r.q14_facture_vs_devis], ['Écart en %', r.q15_ecart_pourcentage || '—'],
      ['Informé événement', r.q16_informe_evenement], ['Cause perçue', r.q17_cause_ecart || '—'],
      ['Réponse libre (Q18)', r.q18_attente || '—'],
    ];

    panel.innerHTML = `
      <div class="toolbar">
        <h2 style="margin:0;">Détail — ${escapeHtml(r.numero_questionnaire)}
          <span class="pill pill-${r.niveau_connaissance}" style="margin-left:8px;">${r.niveau_connaissance}</span>
        </h2>
        <button class="btn-ghost" id="closeDetail">Fermer</button>
      </div>
      <table class="data-table">
        ${fields.map(([label, val]) => `<tr><th style="width:40%;">${escapeHtml(label)}</th><td>${escapeHtml(val)}</td></tr>`).join('')}
      </table>
    `;
    panel.querySelector('#closeDetail').addEventListener('click', () => { panel.style.display = 'none'; });
    panel.scrollIntoView({ behavior: 'smooth' });
  }

  checkAuth();
})();
