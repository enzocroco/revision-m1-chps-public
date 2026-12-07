/* Confort et suivi, partagés par toutes les pages :
   - recherche dans tout le cours (touche « / » ou Ctrl/Cmd+K) ;
   - menu ⋯ : taille du texte, déplier / replier les corrections, haut de page, imprimer ;
   - temps de lecture par chapitre, liens d'ancrage sur les titres, lien « Aller au contenu » ;
   - suivi : sections lues (✓ dans le sommaire), reprise à la dernière section, check-lists ; tableau « Mon suivi » sur l'accueil. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const page = location.pathname.split('/').pop() || 'index.html';
  const PRINT = /[?&]print/.test(location.search);
  const mk = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
  const cours = /^CHPS\d{4}_/.test(page);
  /* texte d'un titre sans le numéro de chapitre, le lien d'ancrage ni le temps de lecture */
  const titreTxt = h => { const c = h.cloneNode(true); c.querySelectorAll('.anc, .rt, .num').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };

  /* ------------------------------------------------------------ petit message en bas de l'écran */
  let toastT;
  function toast(msg) {
    let t = $('.toast'); if (!t) { t = mk('div', 'toast', document.body); t.setAttribute('role', 'status'); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1800);
  }

  /* ------------------------------------------------------------ texte : taille mémorisée */
  const FS = { min: 15, max: 23, def: 17.5 };
  function appliqueTaille(px) { document.documentElement.style.setProperty('--fs', px + 'px'); }
  let taille = parseFloat(LS.get('cours-fs')) || FS.def; if (taille < FS.min || taille > FS.max) taille = FS.def;
  appliqueTaille(taille);

  /* ------------------------------------------------------------ après chargement */
  addEventListener('DOMContentLoaded', () => {
    if (PRINT) return;
    const main = $('main');
    /* lien d'évitement pour le clavier */
    if (main) { main.id = main.id || 'contenu'; const a = mk('a', 'skip', document.body, 'Aller au contenu'); a.href = '#' + main.id; document.body.prepend(a); }
    const toc = $('nav.toc'); if (toc) toc.setAttribute('aria-label', 'Sommaire');
    dock();
    if (cours && main) { ancres(); lecture(); suivi(); }
    if (page === 'index.html' || page === '') accueil();
    recherche();
  });

  /* ------------------------------------------------------------ ancres sur les titres + temps de lecture */
  function ancres() {
    $$('main h2, main h3, main h4.tt').forEach(h => {
      if (!h.id) h.id = 'h-' + Math.random().toString(36).slice(2, 7);
      const a = mk('a', 'anc', h, '#'); a.href = '#' + h.id; a.title = 'Copier le lien de cette section'; a.setAttribute('aria-label', 'Copier le lien de cette section');
      a.onclick = e => { e.preventDefault(); history.replaceState(null, '', '#' + h.id); const url = location.href; if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('Lien copié'), () => toast('Lien : ' + url)); else toast('Lien dans la barre d’adresse'); };
    });
  }
  function lecture() {
    $$('main section.chap').forEach(sec => {
      const h = $('h2', sec); if (!h) return;
      const w = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT); let n, mots = 0;
      while ((n = w.nextNode())) { if (n.parentElement.closest('.katex, script, style, pre')) continue; mots += (n.nodeValue.match(/\S+/g) || []).length; }
      const min = Math.max(1, Math.round(mots / 140));       // lecture d'étude : ~140 mots / minute
      const t = min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${min} min`;
      mk('span', 'rt', h, `${t} de lecture`).title = 'Temps de lecture estimé (hors exercices à faire)';
    });
  }

  /* ------------------------------------------------------------ suivi : sections lues, reprise, check-lists */
  function suivi() {
    const toc = $('nav.toc'); if (!toc) return;
    const KEY = 'seen:' + page, PK = 'prog:' + page;
    let seen = []; try { seen = JSON.parse(LS.get(KEY) || '[]'); } catch (e) { }
    const heads = $$('main h2, main h3');
    const link = h => h._a;
    const marque = () => heads.forEach(h => { if (link(h)) link(h).classList.toggle('seen', seen.includes(h.id)); });
    marque();
    const ecrit = (last) => {
      const chk = $$('ul.chk li'); const done = chk.filter(li => li.classList.contains('done')).length;
      let old = {}; try { old = JSON.parse(LS.get(PK) || '{}'); } catch (e) { }
      const o = Object.assign(old, { seen: seen.length, total: heads.length, chk: [done, chk.length], t: Date.now() });
      if (last) o.last = last;
      LS.set(PK, JSON.stringify(o));
    };
    ecrit();
    /* la rubrique courante (celle en jaune) : lue si on y reste 5 secondes ; on retient où l'on est */
    let timer, courant = null;
    const obs = new MutationObserver(() => {
      const a = $('a.on', toc); if (!a || a === courant) return; courant = a;
      const id = a.getAttribute('href').slice(1);
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!seen.includes(id)) { seen.push(id); LS.set(KEY, JSON.stringify(seen)); marque(); }
        ecrit({ id, text: a.textContent.slice(0, 80) });
      }, 5000);
    });
    obs.observe(toc, { subtree: true, attributes: true, attributeFilter: ['class'] });
    $$('ul.chk li').forEach(li => li.addEventListener('click', () => setTimeout(() => ecrit(), 0)));
  }

  /* ------------------------------------------------------------ menu ⋯ du dock */
  function dock() {
    const d = $('#dock'); if (!d) return;
    const toc = $('nav.toc');
    if (toc) {                                            // fenêtre étroite : le sommaire devient un volet ouvert par ☰
      const som = mk('button', 'tocbtn', d, ICON.menu); som.title = 'Sommaire'; som.setAttribute('aria-label', 'Ouvrir le sommaire');
      const bascule = ouvert => { document.documentElement.classList.toggle('toc-open', ouvert); if (ouvert) { const a = $('a.on', toc); if (a) toc.scrollTop = Math.max(0, a.offsetTop - toc.clientHeight / 2); } };
      som.onclick = e => { e.stopPropagation(); bascule(!document.documentElement.classList.contains('toc-open')); };
      toc.addEventListener('click', e => { if (e.target.closest('a')) bascule(false); });
      document.addEventListener('click', e => { if (document.documentElement.classList.contains('toc-open') && !toc.contains(e.target)) bascule(false); });
      addEventListener('keydown', e => { if (e.key === 'Escape') bascule(false); });
    }
    const loupe = mk('button', '', d, ICON.search); loupe.title = 'Rechercher dans le cours (/)'; loupe.setAttribute('aria-label', 'Rechercher dans le cours'); loupe.onclick = () => window.ouvreRecherche && window.ouvreRecherche();
    const plus = mk('button', '', d, ICON.more); plus.title = 'Plus d’options'; plus.setAttribute('aria-label', 'Plus d’options'); plus.setAttribute('aria-haspopup', 'true'); plus.setAttribute('aria-expanded', 'false');
    const menu = mk('div', 'dockmenu', document.body); menu.hidden = true; menu.setAttribute('role', 'menu');
    const item = (txt, f, keep) => { const b = mk('button', '', menu, txt); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.onclick = () => { f(b); if (!keep) fermer(); }; return b; };
    const fermer = () => { menu.hidden = true; plus.setAttribute('aria-expanded', 'false'); };
    plus.onclick = e => {
      e.stopPropagation(); menu.hidden = !menu.hidden; plus.setAttribute('aria-expanded', String(!menu.hidden));
      if (!menu.hidden) menu.style.bottom = Math.round(innerHeight - d.getBoundingClientRect().top + 10) + 'px';   // juste au-dessus du dock, quelle que soit sa hauteur
    };
    document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) fermer(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { fermer(); plus.focus(); } });
    const rangee = mk('div', 'row', menu, '<span>Taille du texte</span>');
    const moins = mk('button', '', rangee, 'A−'), plusT = mk('button', '', rangee, 'A+');
    moins.setAttribute('aria-label', 'Réduire le texte'); plusT.setAttribute('aria-label', 'Agrandir le texte');
    const regle = dx => { taille = Math.min(FS.max, Math.max(FS.min, taille + dx)); appliqueTaille(taille); LS.set('cours-fs', String(taille)); toast('Texte : ' + taille.toString().replace('.', ',') + ' px'); };
    moins.onclick = () => regle(-1); plusT.onclick = () => regle(1);
    if (cours) {
      item('Déplier toutes les corrections', b => { const sols = $$('details.sol'); const ouvre = sols.some(s => !s.open); sols.forEach(s => { s.open = ouvre; }); b.textContent = ouvre ? 'Replier toutes les corrections' : 'Déplier toutes les corrections'; }, true);
    }
    item('Haut de page', () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
    item('Imprimer / PDF', () => window.print());
    item('Raccourcis : / pour chercher, Échap pour fermer', () => { }, true).disabled = true;
  }

  /* ------------------------------------------------------------ recherche plein texte */
  function recherche() {
    let blocs = null, ov, inp, liste, actif = -1, res = [];
    const SEL = 'main h2, main h3, main h4, main p, main li, main td, main th, main summary, main .lbl, main figcaption';
    function indexe() {
      blocs = [];
      let tete = '';
      $$(SEL).forEach((e, i) => {
        if (e.tagName === 'H2' || e.tagName === 'H3') tete = titreTxt(e);
        if (e.closest('.sympanel')) return;
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n, t = '';
        while ((n = w.nextNode())) { if (n.parentElement.closest('.katex, script, style')) continue; t += n.nodeValue + ' '; }
        t = /^H[234]$/.test(e.tagName) ? titreTxt(e) : t.replace(/\s+/g, ' ').trim();
        if (t.length >= 3) blocs.push({ e, i, t, n: norm(t), tete, titre: /^H[234]$/.test(e.tagName), part: ((e.closest('section.chap[data-part]') || { dataset: {} }).dataset.part) || '' });
      });
    }
    function ouvre() {
      if (!blocs) indexe();
      if (!ov) {
        ov = mk('div', 'srch', document.body); ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Recherche dans le cours');
        const boite = mk('div', 'srch-box', ov);
        inp = mk('input', '', boite); inp.type = 'search'; inp.placeholder = 'Rechercher un mot, une notion, une formule en toutes lettres…'; inp.setAttribute('aria-label', 'Rechercher');
        liste = mk('ul', 'srch-list', boite); liste.setAttribute('role', 'listbox');
        mk('div', 'srch-hint', boite, '↑ ↓ pour choisir · Entrée pour aller au passage · Échap pour fermer');
        ov.addEventListener('mousedown', e => { if (e.target === ov) ferme(); });
        inp.addEventListener('input', cherche);
        inp.addEventListener('keydown', e => {
          if (e.key === 'ArrowDown') { e.preventDefault(); bouge(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); bouge(-1); }
          else if (e.key === 'Enter') { e.preventDefault(); if (res[actif >= 0 ? actif : 0]) va(res[actif >= 0 ? actif : 0]); }
        });
      }
      ov.hidden = false; document.documentElement.classList.add('srch-open'); inp.value = ''; liste.innerHTML = ''; res = []; actif = -1; setTimeout(() => inp.focus(), 20);
    }
    function ferme() { if (ov) { ov.hidden = true; document.documentElement.classList.remove('srch-open'); } }
    function bouge(d) { if (!res.length) return; actif = (actif + d + res.length) % res.length; $$('li', liste).forEach((li, i) => { li.classList.toggle('on', i === actif); li.setAttribute('aria-selected', String(i === actif)); if (i === actif) li.scrollIntoView({ block: 'nearest' }); }); }
    function cherche() {
      const q = norm(inp.value.trim()); liste.innerHTML = ''; res = []; actif = -1;
      if (q.length < 2) return;
      const mots = q.split(/\s+/).filter(Boolean);
      const tous = blocs.filter(b => mots.every(m => b.n.includes(m)));
      tous.sort((a, b) => (b.titre - a.titre) || 0);                      // les titres d'abord, puis l'ordre du cours
      res = tous.slice(0, 40);
      if (!res.length) { mk('li', 'vide', liste, 'Aucun résultat. Essaie un mot plus court, ou sans accent.'); return; }
      res.forEach((b, i) => {
        const li = mk('li', '', liste); li.setAttribute('role', 'option');
        const pos = b.n.indexOf(mots[0]); const deb = Math.max(0, pos - 40), fin = Math.min(b.t.length, pos + 110);
        const ex = surligne(b.t.slice(deb, fin), b.n.slice(deb, fin), mots);
        li.innerHTML = `<span class="ctx">${b.part === 'td' ? 'TD/TP, ' : b.part === 'annales' ? 'Annales, ' : ''}${esc(b.tete || 'Début de page')}${b.titre ? ' (titre)' : ''}</span><span class="ex">${deb > 0 ? '… ' : ''}${ex}${fin < b.t.length ? ' …' : ''}</span>`;
        li.onclick = () => va(b); li.onmousemove = () => { if (actif !== i) { actif = i; bouge(0); } };
      });
      actif = 0; bouge(0);
    }
    /* surligne les mots cherchés ; les positions viennent du texte sans accents (même longueur que l'original) */
    function surligne(txt, ntxt, mots) {
      const m = new Array(txt.length).fill(false);
      mots.forEach(w => { for (let i = ntxt.indexOf(w); i >= 0; i = ntxt.indexOf(w, i + 1)) for (let k = i; k < i + w.length; k++) m[k] = true; });
      let out = '', ouvert = false;
      for (let i = 0; i < txt.length; i++) {
        if (m[i] && !ouvert) { out += '<mark>'; ouvert = true; } else if (!m[i] && ouvert) { out += '</mark>'; ouvert = false; }
        out += esc(txt[i]);
      }
      return out + (ouvert ? '</mark>' : '');
    }
    function va(b) {
      ferme();
      const sec = b.e.closest('section.chap');
      if (sec && !sec.getClientRects().length && window.versPartie) {      // le passage est dans l'autre partie : on y bascule, puis on y va
        try { sessionStorage.setItem('srch-goto', String(b.i)); } catch (e) { }
        window.versPartie(sec.dataset.part || 'cours'); return;
      }
      let p = b.e; while (p) { if (p.tagName === 'DETAILS') p.open = true; p = p.parentElement; }
      setTimeout(() => {
        b.e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
        b.e.classList.add('flash'); setTimeout(() => b.e.classList.remove('flash'), 2200);
      }, 60);
    }
    window.ouvreRecherche = ouvre;
    try {                                                                  // arrivée après un changement de partie demandé par la recherche
      const g = sessionStorage.getItem('srch-goto');
      if (g != null) { sessionStorage.removeItem('srch-goto'); indexe(); const b = blocs.find(x => x.i === +g); if (b) setTimeout(() => va(b), 250); }
    } catch (e) { }
    addEventListener('keydown', e => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); ouvre(); }
      else if (e.key === 'Escape' && ov && !ov.hidden) ferme();
    });
  }

  /* ------------------------------------------------------------ accueil : pop-up « Cours » ou « TD / TP » */
  const PARTIES = {
    '0701': {
      cours: ['Cours', 'Pourquoi paralléliser, moyens, mesure de performance (Amdahl), modèles, conception d’un algorithme, OpenMP, MPI. Puis fiche de survie et QCM.', '8 chapitres + QCM'],
      td: ['Exercices', 'Exercices type DST : énoncé, indice, puis correction détaillée.', '1 chapitre'],
      annales: ['Annales', 'Le DST de janvier 2026 refait et corrigé : simulation d’un anneau sur un arbre, hypercube, réduction OpenMP, Dijkstra parallèle en MPI (codes compilés et testés).', '1 sujet']
    },
    '0703': {
      cours: ['Cours', 'Image = vecteur, opérateurs et problèmes inverses, imagerie discrète, convolution, morphologie mathématique. Puis fiche de survie et QCM.', '7 chapitres + QCM'],
      td: ['Exercices', 'Exercices type DS : énoncé, indice, puis correction détaillée.', '1 chapitre'],
      annales: ['Annales', 'L’examen 2024 (image satellite) et l’examen final (opérateurs linéaires, filtre séparable, géométrie discrète, filtres itérés, contours), corrigés.', '2 sujets']
    },
    '0704': {
      cours: ['Cours', 'Qualité d’un estimateur, moments, maximum de vraisemblance, intervalles de confiance, tests, tables et Python, puis la fiche méthode (tailles d’échantillon, capture-recapture, test apparié, variance, ANOVA). Fiche de survie et QCM.', '9 chapitres + QCM'],
      td: ['Exercices', 'Exercices type DST : énoncé, indice, puis correction détaillée.', '1 chapitre'],
      annales: ['Annales', 'Le DST blanc de statistiques en entier, corrigé : intervalles de confiance, test de proportion, test apparié, ANOVA.', '1 sujet']
    },
    '0706': {
      cours: ['Cours', 'Maillages P1, qualité, modèle thermique, Dirichlet · Neumann · Robin à fond (avec questions de cours rédigées), formulation variationnelle, élément de référence et quadrature, assemblage. Puis fiche de survie et QCM.', '7 chapitres + QCM'],
      td: ['Exercices', 'Exercices type TD/DS corrigés, énoncé puis correction détaillée.', '1 chapitre'],
      annales: ['Annales', 'Les DST de mai 2024 et mai 2025 refaits et corrigés : formulation variationnelle, Galerkin, transformation affine, fonctions de forme, quadrature.', '2 sujets']
    }
  };
  function choixPartie() {
    const cartes = $$('a.card[href]'); if (!cartes.length) return;
    let ov, boite, retour;
    const ferme = () => { if (ov) { ov.hidden = true; document.documentElement.classList.remove('srch-open'); if (retour) retour.focus(); } };
    const ouvre = a => {
      const href = a.getAttribute('href').split('#')[0], num = (href.match(/CHPS(\d{4})/) || [])[1], P = PARTIES[num]; if (!P) return false;
      if (!ov) {
        ov = mk('div', 'pick', document.body); ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
        ov.addEventListener('mousedown', e => { if (e.target === ov) ferme(); });
        addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) ferme(); });
      }
      retour = a;
      const titre = ($('h3', a) || {}).textContent || '', code = ($('.code', a) || {}).textContent || '';
      ov.setAttribute('aria-label', 'Choisir une partie de ' + code);
      ov.innerHTML = '';
      boite = mk('div', 'pick-box', ov); boite.style.setProperty('--accent', a.style.getPropertyValue('--cc') || 'var(--accent)');
      const x = mk('button', 'x', boite, '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer'); x.onclick = ferme;
      mk('h2', '', boite, esc(code) + ' · ' + esc(titre));
      mk('p', 'sub', boite, 'Que veux-tu ouvrir ?');
      const g = mk('div', 'pick-grid', boite);
      ['cours', 'td', 'annales'].forEach(k => {
        const [nom, desc, taille] = P[k];
        const o = mk('a', 'pick-opt', g, `<b>${esc(nom)}</b><span class="d">${esc(desc)}</span><span class="d">${esc(taille)}</span><span class="go">Ouvrir</span>`);
        o.href = href + '?partie=' + k;
      });
      ov.hidden = false; document.documentElement.classList.add('srch-open');
      setTimeout(() => $('.pick-opt', boite).focus(), 20);
      return true;
    };
    cartes.forEach(a => a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;     // ouvrir dans un nouvel onglet : lien normal
      if (ouvre(a)) e.preventDefault();
    }));
  }

  /* ------------------------------------------------------------ accueil : « Mon suivi » */
  function accueil() {
    choixPartie();
    const cartes = $$('a.card[href]'); if (!cartes.length) return;
    const lignes = cartes.map(a => {
      const href = a.getAttribute('href').split('#')[0], num = (href.match(/CHPS(\d{4})/) || [])[1];
      let p = null, q = null;
      try { p = JSON.parse(LS.get('prog:' + href) || 'null'); } catch (e) { }
      try { q = JSON.parse(LS.get('qcm:' + num) || 'null'); } catch (e) { }
      return { href, num, titre: ($('h3', a) || {}).textContent || href, code: ($('.code', a) || {}).textContent || '', couleur: a.style.getPropertyValue('--cc'), p, q };
    });
    const touche = lignes.some(l => l.p || l.q);
    const cible = $$('h3').find(h => /Comprendre chaque formule/.test(h.textContent)); if (!cible) return;
    const box = mk('div', 'suivi'); cible.parentNode.insertBefore(box, cible);
    mk('h3', '', box, 'Mon suivi');
    if (!touche) { mk('p', 'muted', box, 'Ton suivi apparaîtra ici : sections lues, scores aux QCM, check-lists, et un lien pour <b>reprendre là où tu t’es arrêté</b>. Tout reste dans ton navigateur.'); return; }
    const recent = lignes.filter(l => l.p && l.p.last).sort((a, b) => b.p.t - a.p.t)[0];
    if (recent) mk('p', 'reprise', box, `<a class="reprendre" href="${recent.href}#${recent.p.last.id}">Reprendre : <b>${esc(recent.code)}</b> — ${esc(recent.p.last.text)}</a>`);
    const tab = mk('div', 'tw', box, '<table><tr><th>Cours</th><th>Sections lues</th><th>QCM</th><th>Check-lists</th><th></th></tr></table>');
    const t = $('table', tab);
    lignes.forEach(l => {
      const lu = l.p ? Math.round(100 * l.p.seen / Math.max(1, l.p.total)) : 0;
      const tr = mk('tr', '', t);
      mk('td', '', tr, `<b>${esc(l.code)}</b> <span class="muted">${esc(l.titre.slice(0, 42))}</span>`);
      mk('td', '', tr, `<span class="pgbar" style="--cc:${l.couleur || 'var(--accent)'}"><i style="width:${lu}%"></i></span> <span class="muted">${l.p ? l.p.seen + '/' + l.p.total : '—'}</span>`);
      mk('td', 'c', tr, l.q ? `<b>${l.q.best}/${l.q.total}</b>` : '<span class="muted">—</span>');
      mk('td', 'c', tr, l.p && l.p.chk[1] ? `${l.p.chk[0]}/${l.p.chk[1]}` : '<span class="muted">—</span>');
      mk('td', 'c', tr, `<a href="${l.href}${l.p && l.p.last ? '#' + l.p.last.id : ''}">${l.p && l.p.last ? 'Reprendre' : 'Ouvrir'}</a>`);
    });
    const reset = mk('button', 'xbtn', box, 'Effacer mon suivi'); reset.type = 'button'; reset.style.marginTop = '8px';
    reset.onclick = () => { if (confirm('Effacer tes sections lues, scores de QCM et check-lists ? (action irréversible)')) { try { Object.keys(localStorage).filter(k => /^(prog|seen|qcm|chk):/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) { } location.reload(); } };
  }
})();
