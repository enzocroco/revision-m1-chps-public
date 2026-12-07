/* CHPS0706 — chapitre « Dirichlet, Neumann, Robin » : mini-solveur 1D (mêmes formules que TP/conditions_limites_1d.py)
   et terrain de jeu #clplay.  Problème : -(kappa u')' = f sur ]0, L[ ; n = -1 en x = 0, n = +1 en x = L.
   Conditions : {t:'D', v:uD}  |  {t:'N', g}  (flux sortant -kappa du/dn = g)  |  {t:'R', a:alpha, uE} */
(function () {
  'use strict';

  /* résolution d'un petit système dense par élimination de Gauss avec pivot */
  function gauss(A, b) {
    const n = b.length; A = A.map(r => r.slice()); b = b.slice();
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
      if (Math.abs(A[i][i]) < 1e-300) return null;
      for (let r = i + 1; r < n; r++) { const m = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= m * A[i][c]; b[r] -= m * b[i]; }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
    return x;
  }

  /* solution exacte : u = -f x²/(2 kappa) + A x + B ; une équation linéaire par condition */
  function exact(p) {
    const { L, kappa, f } = p;
    const eq = (cl, X, n) => {
      const u0 = -f * X * X / (2 * kappa), du0 = -f * X / kappa;
      if (cl.t === 'D') return [[X, 1], cl.v - u0];
      if (cl.t === 'N') return [[-kappa * n, 0], cl.g + kappa * n * du0];
      return [[-kappa * n - cl.a * X, -cl.a], cl.a * (u0 - cl.uE) + kappa * n * du0];
    };
    const [l1, r1] = eq(p.left, 0, -1), [l2, r2] = eq(p.right, L, +1);
    const det = l1[0] * l2[1] - l1[1] * l2[0];
    if (Math.abs(det) < 1e-12) return null;                       // Neumann des deux côtés
    const A = (r1 * l2[1] - l1[1] * r2) / det, B = (l1[0] * r2 - r1 * l2[0]) / det;
    return { A, B, u: x => -f * x * x / (2 * kappa) + A * x + B, du: x => -f * x / kappa + A };
  }

  /* éléments finis P1 : assemblage + prise en compte des conditions. method = 'elimination' | 'penalisation' | 'lignes' */
  function solve(p, n, method, alphaPen) {
    const { L, kappa, f } = p, N = n + 1, h = L / n, ap = alphaPen || 1e8;
    const K = Array.from({ length: N }, () => new Array(N).fill(0)), F = new Array(N).fill(0), x = [];
    for (let i = 0; i < N; i++) x.push(i * h);
    for (let e = 0; e < n; e++) { K[e][e] += kappa / h; K[e + 1][e + 1] += kappa / h; K[e][e + 1] -= kappa / h; K[e + 1][e] -= kappa / h; F[e] += f * h / 2; F[e + 1] += f * h / 2; }
    const imposes = [];
    [[0, p.left], [N - 1, p.right]].forEach(([I, c]) => {
      if (c.t === 'D') imposes.push([I, c.v]);
      else if (c.t === 'N') F[I] -= c.g;
      else { K[I][I] += c.a; F[I] += c.a * c.uE; }
    });
    let U;
    if (method === 'penalisation') { imposes.forEach(([I, v]) => { K[I][I] += ap; F[I] += ap * v; }); U = gauss(K, F); }
    else if (method === 'lignes') { imposes.forEach(([I, v]) => { K[I].fill(0); K[I][I] = 1; F[I] = v; }); U = gauss(K, F); }
    else {
      const D = imposes.map(a => a[0]), libres = []; for (let i = 0; i < N; i++) if (!D.includes(i)) libres.push(i);
      const Fl = libres.map(i => F[i] - imposes.reduce((s, [J, v]) => s + K[i][J] * v, 0));
      const Ul = gauss(libres.map(i => libres.map(j => K[i][j])), Fl); U = Ul && new Array(N).fill(0);
      if (U) { libres.forEach((i, k) => { U[i] = Ul[k]; }); imposes.forEach(([I, v]) => { U[I] = v; }); }
    }
    return { x, U, K, F, imposes };
  }

  window.CL1D = { gauss, exact, solve };

  /* ------------------------------------------------------------------ terrain de jeu #clplay */
  function jeu() {
    const host = document.getElementById('clplay'); if (!host) return;
    const f2 = (v, d = 2) => (Math.abs(v) < 5e-13 ? 0 : v).toFixed(d).replace('.', ',');
    const E = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
    const etat = { f: 0, kappa: 1, left: { t: 'D', v: 20 }, right: { t: 'R', a: 2, uE: -5 } };

    const ctl = E('div', 'clctl', host), plot = E('div', 'clout', host);
    const champ = (parent, label, key, obj, min, max, step) => {
      const w = E('label', 'clf', parent, `<span>${label}</span>`);
      const r = E('input', '', w); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = obj[key];
      const o = E('output', '', w, f2(obj[key], step < 1 ? (step < .1 ? 2 : 1) : 0)); r.setAttribute('aria-label', label);
      r.oninput = () => { obj[key] = +r.value; o.textContent = f2(obj[key], step < 1 ? (step < .1 ? 2 : 1) : 0); dessine(); };
      return w;
    };
    const bout = (titre, cote) => {
      const b = E('div', 'clend', ctl, `<b>${titre}</b>`);
      const sel = E('select', '', b); sel.setAttribute('aria-label', 'Condition ' + titre);
      [['D', 'Dirichlet : on impose u'], ['N', 'Neumann : on impose le flux'], ['R', 'Robin : échange avec l’extérieur']].forEach(([v, l]) => { const o = E('option', '', sel, l); o.value = v; });
      const zone = E('div', 'clparams', b);
      const refait = () => {
        zone.innerHTML = ''; const c = etat[cote];
        if (c.t === 'D') champ(zone, 'u imposé (°C)', 'v', c, -10, 40, 1);
        else if (c.t === 'N') champ(zone, 'flux sortant g (W/m²)', 'g', c, -30, 30, 1);
        else { champ(zone, 'α (W/m²/K)', 'a', c, 0, 20, .1); champ(zone, 'u_E (°C)', 'uE', c, -10, 40, 1); }
      };
      sel.value = etat[cote].t;
      sel.onchange = () => { etat[cote] = sel.value === 'D' ? { t: 'D', v: 20 } : sel.value === 'N' ? { t: 'N', g: 0 } : { t: 'R', a: 2, uE: -5 }; refait(); dessine(); };
      refait(); return b;
    };
    bout('Bout gauche (x = 0, normale n = −1)', 'left'); bout('Bout droit (x = L = 1, normale n = +1)', 'right');
    const glob = E('div', 'clend', ctl, '<b>La barre</b>');
    champ(glob, 'source f (W/m³)', 'f', etat, -40, 40, 1); champ(glob, 'conductivité κ', 'kappa', etat, .5, 5, .5);

    const nom = c => c.t === 'D' ? `u = ${f2(c.v, 0)}` : c.t === 'N' ? `−κ ∂ₙu = ${f2(c.g, 0)}` : `−κ ∂ₙu = ${f2(c.a, 1)} (u ${c.uE < 0 ? '+ ' + f2(-c.uE, 0) : c.uE > 0 ? '− ' + f2(c.uE, 0) : ''})`.replace(' )', ')');

    function dessine() {
      const p = { L: 1, kappa: etat.kappa, f: etat.f, left: etat.left, right: etat.right };
      const W = 560, H = 270, x0 = 56, x1 = W - 30, yb = H - 42, yh = 78;
      let msg = '', cls = 'good', courbes = [], nodes = null, flux = null;
      const ex = exact(p);
      if (ex) {
        courbes = [{ u: ex.u, dash: false }];
        const s = solve(p, 5, 'elimination'); nodes = s.U ? s.x.map((x, i) => [x, s.U[i]]) : null;
        flux = [p.kappa * ex.du(0), -p.kappa * ex.du(1)];                      // flux sortant -kappa du/dn : n = -1 en 0, +1 en L
        msg = `Solution unique. Bilan : flux sortant en 0 + flux sortant en 1 = <b>${f2(flux[0] + flux[1])}</b> = ∫f = <b>${f2(p.f * p.L)}</b> (la chaleur produite finit par sortir).`;
      } else {
        const gl = etat.left.g, gr = etat.right.g, A = gl / p.kappa;
        const comp = Math.abs(gl + gr - p.f * p.L) < 1e-9;
        if (comp) {
          const u = x => -p.f * x * x / (2 * p.kappa) + A * x;
          courbes = [-10, 0, 10].map(c => ({ u: x => u(x) + c, dash: c !== 0 }));
          msg = `Neumann des deux côtés et g₀ + g₁ = ${f2(gl + gr, 0)} = ∫f : une solution existe, mais elle est définie <b>à une constante près</b> (courbes pointillées : les autres solutions). La matrice K est singulière.`; cls = 'avert';
        } else {
          msg = `<b>Pas de solution.</b> Neumann des deux côtés : il faut g₀ + g₁ = ∫f. Ici g₀ + g₁ = ${f2(gl + gr, 0)} mais ∫f = ${f2(p.f * p.L, 0)} : la chaleur produite ne peut pas sortir au bon rythme (la température monterait sans fin).`; cls = 'err';
        }
      }
      let lo = Infinity, hi = -Infinity;
      courbes.forEach(c => { for (let i = 0; i <= 60; i++) { const v = c.u(i / 60); if (v < lo) lo = v; if (v > hi) hi = v; } });
      if (!isFinite(lo)) { lo = 0; hi = 1; }
      if (hi - lo < 1) { const m = (hi + lo) / 2; lo = m - .5; hi = m + .5; }
      const pad = (hi - lo) * .12; lo -= pad; hi += pad;
      const X = x => x0 + (x1 - x0) * x, Y = v => yb - (yb - yh) * (v - lo) / (hi - lo);
      let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Profil de température dans la barre">`;
      s += `<line class="ln" x1="${x0}" y1="${yb}" x2="${x1}" y2="${yb}"/><line class="thin" x1="${x0}" y1="${yh - 8}" x2="${x0}" y2="${yb}"/>`;
      s += `<text class="lt" x="${x0}" y="${yb + 15}" text-anchor="middle">x=0</text><text class="lt" x="${x1}" y="${yb + 15}" text-anchor="middle">x=L</text>`;
      s += `<text class="lt" x="${x0 - 6}" y="${Y(hi - pad) + 4}" text-anchor="end">${f2(hi - pad, 0)}</text><text class="lt" x="${x0 - 6}" y="${Y(lo + pad) + 4}" text-anchor="end">${f2(lo + pad, 0)}</text>`;
      s += `<text class="lt" x="12" y="${(yh + yb) / 2}" transform="rotate(-90 12 ${(yh + yb) / 2})" text-anchor="middle">u (°C)</text>`;
      courbes.forEach(c => { const pts = []; for (let i = 0; i <= 80; i++) pts.push(`${X(i / 80).toFixed(1)},${Y(c.u(i / 80)).toFixed(1)}`); s += `<polyline class="a4${c.dash ? ' dash' : ''}" points="${pts.join(' ')}"${c.dash ? ' style="opacity:.55"' : ''}/>`; });
      if (nodes) nodes.forEach(([x, u]) => { s += `<circle cx="${X(x).toFixed(1)}" cy="${Y(u).toFixed(1)}" r="4.5" class="fs1" stroke="var(--stext)" stroke-width="1.4"/>`; });
      /* étiquettes des conditions, au-dessus des deux bouts */
      s += `<text class="b tx2" x="${x0}" y="18" text-anchor="start">${nom(etat.left)}</text><text class="b tx3" x="${x1}" y="18" text-anchor="end">${nom(etat.right)}</text>`;
      if (flux) {
        /* flèche de flux sortant : vers l'extérieur de la barre si q > 0 (la chaleur sort), vers l'intérieur si q < 0 (elle entre) */
        const fl = (xp, q, sgn) => { const L = Math.max(-1, Math.min(1, q / 30)) * 36 * sgn, g = xp < 100; return `<line x1="${xp}" y1="46" x2="${xp + L}" y2="46" class="a2" style="stroke-width:2.6"${Math.abs(L) > 2 ? ' marker-end="url(#clar)"' : ''}/><text class="lt" x="${g ? xp - 4 : xp + 4}" y="64" text-anchor="${g ? 'start' : 'end'}">flux sortant ${f2(q, 1)}</text>`; };
        s += `<defs><marker id="clar" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--s2)"/></marker></defs>`;
        s += fl(x0, flux[0], -1) + fl(x1, flux[1], 1);
      }
      s += '</svg>';
      let det = '';
      if (flux) {
        det = `<table><tr><th></th><th>x = 0</th><th>x = L</th></tr><tr><td class="b">température u</td><td>${f2(ex.u(0))}</td><td>${f2(ex.u(1))}</td></tr><tr><td class="b">flux sortant −κ ∂ₙu</td><td>${f2(flux[0])}</td><td>${f2(flux[1])}</td></tr></table>`;
      }
      plot.innerHTML = s + det + `<div class="msg ${cls}">${msg}</div>`;
    }
    dessine();
  }
  /* ------------------------------------------------------------------ entraînement à l'oral #clquiz :
     tire une question de cours au hasard (sans répétition), laisse le temps de répondre, puis révèle la réponse rédigée */
  function quiz() {
    const host = document.getElementById('clquiz'); if (!host) return;
    const cartes = [...document.querySelectorAll('#cl .cq')]; if (!cartes.length) return;
    let pioche = [], vues = 0, courante = null;
    const E = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
    const melange = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const bar = E('div', 'clqbar', host), zone = E('div', 'clqzone', host);
    const go = E('button', 'xbtn', bar, 'Question au hasard'); go.type = 'button';
    const compte = E('span', 'clqcount', bar, `0 / ${cartes.length} vues`);
    zone.setAttribute('aria-live', 'polite');
    function tire() {
      if (!pioche.length) { pioche = melange(cartes.slice()); vues = 0; }
      courante = pioche.pop(); vues++;
      compte.textContent = `${vues} / ${cartes.length} vues`;
      const t = courante.querySelector('.cqt'), num = t.querySelector('span').textContent, txt = t.textContent.slice(num.length).trim();
      zone.innerHTML = '';
      const q = E('div', 'clqq', zone, `<b>Question ${num}</b><span>${txt.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`);
      E('p', 'clqhint', zone, 'Réponds à voix haute ou sur une feuille (4 temps : définir, sens physique, formule, conséquence), puis compare.');
      const rev = E('button', 'xbtn', zone, 'Voir la réponse rédigée'); rev.type = 'button';
      const rep = E('div', 'clqrep', zone); rep.hidden = true;
      rev.onclick = () => { rep.innerHTML = courante.querySelector('details > div').innerHTML; rep.hidden = false; rev.hidden = true; };
      go.textContent = 'Question suivante';
    }
    go.onclick = tire;
  }
  const init = () => { jeu(); quiz(); };
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
