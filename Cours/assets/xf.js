/* ===== Moteur d'explication des formules =====
   1) XF.add(id, {...}) + <div class="xf" data-x="id"> : carte « Décortiquer » (formule colorée, pastilles de variables,
      fiche détaillée par variable, pas-à-pas, mini-simulation).
   2) GLOSS.init({all, ch}) : info-bulle sur n'importe quel symbole de n'importe quelle formule + panneau « Symboles ». */
(function () {
  const PRINT = /[?&]print/.test(location.search);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const katex = () => window.katex;
  const tex = (t, display) => { try { return katex().renderToString(t, { throwOnError: false, displayMode: !!display, trust: true }); } catch (e) { return t; } };
  const reg = {}; const GL = { all: {}, ch: {} };
  const fmt = (x, d = 2) => (Math.abs(x) >= 1e6 ? x.toExponential(2) : (+x).toFixed(d)).replace('.', ',');

  /* texte enrichi : $tex$, **gras**, {{cle}} (symbole coloré de la formule courante) */
  function rich(s, ctx) {
    if (s == null) return '';
    return String(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/(\$[^$]+\$)/g).map(p => {
      if (p.length > 2 && p[0] === '$' && p[p.length - 1] === '$') return tex(p.slice(1, -1));
      if (ctx) p = p.replace(/\{\{(\w+)\}\}/g, (m, k) => ctx.sym[k] ? `<b class="${ctx.ci(k)}">${tex(ctx.sym[k])}</b>` : m);
      return p;
    }).join('');
  }

  /* ---------- carte « Décortiquer » ---------- */
  function build(host) {
    const id = host.dataset.x, d = reg[id];
    if (!d) { host.textContent = '[formule inconnue : ' + id + ']'; return; }
    const order = [], sym = {};
    const marked = d.tex.replace(/\[\[(\w+)\|([\s\S]*?)\]\]/g, (m, k, t) => {
      if (!order.includes(k)) order.push(k); if (!sym[k]) sym[k] = t;
      return `\\htmlClass{xt k-${k} c${order.indexOf(k) % 8}}{${t}}`;
    });
    const ci = k => 'c' + (Math.max(0, order.indexOf(k)) % 8);
    const ctx = { sym, ci };
    Object.keys(d.vars || {}).forEach(k => { if (d.vars[k].t) sym[k] = d.vars[k].t; });
    const det = document.createElement('details'); det.className = 'xf'; if (PRINT) det.open = true;
    det.innerHTML = `<summary><span class="lens"></span><span class="ttl">Décortiquer : ${rich(d.title)}</span><span class="go">ouvrir</span></summary>
      <div class="xbody">
        <div class="xformula">${tex(marked, true)}</div>
        <p class="xhint">Clique sur une <b>couleur</b> dans la formule (ou sur une pastille) : tu verras ce que c'est, son rôle et ce qui se passe si on le fait varier.</p>
        <div class="xchips"></div><div class="xdetail" hidden></div>
        <div class="xsteps"><div class="xnavrow"><span class="lbl2">Pas à pas</span><button class="xbtn prev">Précédent</button><span class="xdots"></span><button class="xbtn next">Suivant</button></div>
          <div class="xbubble"></div></div>
      </div>`;
    host.replaceWith(det);
    const F = $('.xformula', det), chips = $('.xchips', det), detail = $('.xdetail', det), bub = $('.xbubble', det), dots = $('.xdots', det);
    const toks = $$('.xt', F);
    order.forEach(k => {
      const v = (d.vars || {})[k] || {};
      const c = document.createElement('button'); c.className = 'xchip ' + ci(k); c.dataset.k = k;
      c.innerHTML = `<span class="sy">${tex(sym[k])}</span><span>${rich(v.n || k, ctx)}</span>`;
      chips.appendChild(c);
    });
    const hov = (k, on) => { toks.filter(t => t.classList.contains('k-' + k)).forEach(t => t.classList.toggle('hov', on)); const c = $(`.xchip[data-k="${k}"]`, chips); if (c) c.classList.toggle('hov', on); };
    let sel = null;
    function show(k) {
      if (sel === k) { sel = null; detail.hidden = true; $$('.xchip', chips).forEach(c => c.classList.remove('sel')); return; }
      sel = k; const v = (d.vars || {})[k] || {};
      $$('.xchip', chips).forEach(c => c.classList.toggle('sel', c.dataset.k === k));
      detail.className = 'xdetail ' + ci(k); detail.hidden = false;
      const row = (cls, lab, txt) => txt ? `<div class="xrow ${cls}"><b class="lab">${lab}</b>${rich(txt, ctx)}</div>` : '';
      detail.innerHTML = `<h5><span class="sy">${tex(sym[k])}</span>${rich(v.n || k, ctx)}</h5>` +
        row('', "C'est quoi", v.what) + row('', 'Son rôle ici', v.r) + row('eff', 'Si il change', v.e) + row('', 'Valeurs / unité', v.u) + row('', 'Piège', v.w);
    }
    toks.forEach(t => { const k = [...t.classList].find(x => x.startsWith('k-')).slice(2); t.addEventListener('mouseenter', () => hov(k, true)); t.addEventListener('mouseleave', () => hov(k, false)); t.addEventListener('click', () => show(k)); });
    $$('.xchip', chips).forEach(c => { const k = c.dataset.k; c.addEventListener('mouseenter', () => hov(k, true)); c.addEventListener('mouseleave', () => hov(k, false)); c.addEventListener('click', () => show(k)); });

    /* pas à pas */
    const steps = [{ on: null, t: d.say }].concat(d.steps || []);
    let cur = 0;
    steps.forEach((s, i) => { const b = document.createElement('i'); b.title = i ? 'étape ' + i : "vue d'ensemble"; b.onclick = () => go(i); dots.appendChild(b); });
    const prev = $('.prev', det), next = $('.next', det);
    function go(i) {
      cur = Math.max(0, Math.min(steps.length - 1, i)); const s = steps[cur];
      F.classList.toggle('stepping', !!s.on);
      toks.forEach(t => { const k = [...t.classList].find(x => x.startsWith('k-')).slice(2); t.classList.toggle('on', !!s.on && s.on.includes(k)); });
      $$('i', dots).forEach((b, j) => b.classList.toggle('on', j === cur));
      bub.innerHTML = (cur ? `<b>Étape ${cur}/${steps.length - 1} — </b>` : `<b>Vue d'ensemble — </b>`) + rich(s.t, ctx);
      prev.disabled = cur === 0; next.disabled = cur === steps.length - 1;
    }
    prev.onclick = () => go(cur - 1); next.onclick = () => go(cur + 1); go(0);
    det.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });

    /* mini-simulation */
    if (d.live) {
      const L = d.live, box = document.createElement('div'); box.className = 'xlive';
      box.innerHTML = `<h6>${rich(L.title || 'Essaie avec des nombres')}</h6>`;
      const vals = {}, outs = {};
      L.vars.forEach(v => {
        const r = document.createElement('div'); r.className = 'xlrow';
        r.innerHTML = `<span class="lab ${v.k && order.includes(v.k) ? ci(v.k) : ''}">${rich(v.label, ctx)}</span>`;
        if (v.opts) {
          const s = document.createElement('select'); v.opts.forEach(o => { const op = document.createElement('option'); op.value = o.v ?? o; op.textContent = o.l ?? o; if ((o.v ?? o) == v.val) op.selected = true; s.appendChild(op); });
          s.onchange = () => { vals[v.k] = +s.value; upd(); }; vals[v.k] = +s.value; r.appendChild(s);
        } else {
          const s = document.createElement('input'); s.type = 'range'; s.min = v.min; s.max = v.max; s.step = v.step || 1; s.value = v.val;
          const o = document.createElement('output'); outs[v.k] = o; vals[v.k] = +v.val;
          s.oninput = () => { vals[v.k] = +s.value; upd(); }; r.append(s, o);
        }
        box.appendChild(r);
      });
      const out = document.createElement('div'); out.className = 'xlout'; box.appendChild(out);
      function upd() { L.vars.forEach(v => { if (outs[v.k]) outs[v.k].textContent = (v.fmt ? v.fmt(vals[v.k]) : String(vals[v.k]).replace('.', ',')); }); out.innerHTML = rich(L.out(vals, ci, fmt), ctx); }
      $('.xbody', det).appendChild(box); upd();
    }
  }

  /* ---------- glossaire : info-bulles ---------- */
  const norm = s => s.replace(/−/g, '-').replace(/[​\s]/g, '');
  const ACC = { '¯': '̄', 'ˉ': '̄', '‾': '̄', '^': '̂', 'ˆ': '̂', '~': '̃', '˜': '̃' };
  function leafText(root, skipAccent) {
    let t = ''; $$('span', root).forEach(s => { if (!s.children.length && !s.closest('.accent-body') && !s.closest('.msupsub') && !s.closest('.mspace') && !s.closest('.strut')) t += s.textContent; });
    return norm(t);
  }
  function baseKey(baseEl) {
    if (!baseEl) return '';
    const acc = baseEl.classList && baseEl.classList.contains('accent') ? baseEl : baseEl.querySelector && baseEl.querySelector('.accent');
    if (acc) { const ab = $('.accent-body', acc); const a = ab ? ACC[norm(ab.textContent)] || '' : ''; return leafText(acc) + a; }
    return leafText(baseEl) || norm(baseEl.textContent || '');
  }
  function candidates(leaf) {
    const c = []; const sub = leaf.closest('.msupsub'); const acc = leaf.closest('.accent');
    if (leaf.closest('.accent-body') && acc) { const k = baseKey(acc); return [k, k.replace(/[̀-ͯ]/g, '')]; }
    if (sub) {
      let host = sub.parentElement; const base = sub.previousElementSibling; const bk = baseKey(base);
      const st = norm(sub.textContent);
      c.push(bk + '|' + st); c.push('_' + norm(leaf.textContent)); c.push('_' + st);
      return c.filter(Boolean);
    }
    const t = norm(leaf.textContent); if (!t) return c;
    const parent = leaf.parentElement; const nxt = leaf.nextElementSibling;
    if (acc) { const k = baseKey(acc); const msn = acc.nextElementSibling; if (msn && msn.classList.contains('msupsub')) c.push(k + '|' + norm(msn.textContent)); c.push(k); c.push(t); return c; }
    if (nxt && nxt.classList.contains('msupsub')) c.push(t + '|' + norm(nxt.textContent));
    c.push(t); return c;
  }
  function chapOf(el) { const s = el.closest('section.chap'); const n = s && $('.num', s); return n ? n.textContent.trim() : '*'; }
  function entry(key, chap) { return (GL.ch[chap] && GL.ch[chap][key]) || GL.all[key]; }
  function mark() {
    if (!Object.keys(GL.all).length && !Object.keys(GL.ch).length) return;
    $$('main .katex-html').forEach(root => {
      if (root.closest('.xformula')) return;
      const chap = chapOf(root);
      $$('span', root).forEach(s => {
        if (s.children.length || s.closest('.mspace') || s.closest('.strut') || !s.textContent.trim()) return;
        for (const k of candidates(s)) { const e = entry(k, chap); if (e) { s.classList.add('gl'); s._g = { k, e }; return; } }
      });
    });
  }
  let tip, tipT;
  function showTip(el) {
    const g = el._g; if (!g) return; const e = g.e;
    if (!tip) { tip = document.createElement('div'); tip.className = 'glt'; document.body.appendChild(tip); tip.addEventListener('mouseenter', () => clearTimeout(tipT)); tip.addEventListener('mouseleave', hideTip); }
    clearTimeout(tipT);
    tip.innerHTML = `<div class="gh"><span class="sy">${tex(e.t || g.k)}</span><span>${rich(e.n)}</span></div>` + (e.r ? `<div class="gr"><b>Rôle</b>${rich(e.r)}</div>` : '') + (e.e ? `<div class="gx">${rich(e.e)}</div>` : '');
    tip.style.display = 'block';
    const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = Math.min(innerWidth - tw - 10, Math.max(10, r.left + r.width / 2 - tw / 2)), y = r.bottom + 10;
    if (y + th > innerHeight - 10) y = Math.max(10, r.top - th - 10);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function hideTip() { tipT = setTimeout(() => { if (tip) tip.style.display = 'none'; }, 160); }
  document.addEventListener('mouseover', e => { const g = e.target.closest && e.target.closest('.katex .gl'); if (g) showTip(g); });
  document.addEventListener('mouseout', e => { const g = e.target.closest && e.target.closest('.katex .gl'); if (g) hideTip(); });
  document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('.katex .gl'); if (g) showTip(g); else if (tip && !e.target.closest('.glt')) tip.style.display = 'none'; });
  addEventListener('scroll', () => { if (tip) tip.style.display = 'none'; }, { passive: true });

  /* ---------- panneau « Symboles » ---------- */
  function panel() {
    if (!Object.keys(GL.all).length && !Object.keys(GL.ch).length) return;
    const dock = $('#dock'); const b = document.createElement('button'); b.className = 'sym'; b.title = 'Dictionnaire des symboles'; b.setAttribute('aria-label', 'Dictionnaire des symboles'); b.innerHTML = ICON.sigma; dock.prepend(b);
    const p = document.createElement('aside'); p.className = 'sympanel';
    p.innerHTML = `<header><h4><span>Dictionnaire des symboles</span><button aria-label="fermer">×</button></h4><input type="search" placeholder="chercher : n, sigma, moyenne…"></header><div class="symlist"></div>`;
    document.body.appendChild(p);
    const list = $('.symlist', p), inp = $('input', p);
    const titles = {}; $$('section.chap').forEach(s => { const n = $('.num', s), h = $('h2', s); if (n && h) titles[n.textContent.trim()] = h.textContent.replace(n.textContent, '').trim(); });
    function currentChap() { let best = '*'; $$('section.chap').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) { const n = $('.num', s); if (n) best = n.textContent.trim(); } }); return best; }
    function fill() {
      const q = inp.value.trim().toLowerCase(), cur = currentChap(); let html = '';
      const grp = (title, obj) => { const items = Object.entries(obj).filter(([k, e]) => !k.includes('|') && !k.startsWith('_') || true).filter(([k, e]) => !q || (k + ' ' + (e.n || '') + ' ' + (e.r || '')).toLowerCase().includes(q));
        if (!items.length) return ''; return `<div class="grp">${title}</div>` + items.map(([k, e]) => `<div class="symitem"><div class="sy">${tex(e.t || k)}</div><div class="tx"><b>${rich(e.n)}</b><br>${rich(e.r || '')}</div></div>`).join(''); };
      if (GL.ch[cur]) html += grp(`Chapitre ${cur} · ${titles[cur] || ''}`, GL.ch[cur]);
      html += grp('Partout dans ce cours', GL.all);
      Object.keys(GL.ch).filter(c => c !== cur).forEach(c => { html += grp(`Chapitre ${c} · ${titles[c] || ''}`, GL.ch[c]); });
      list.innerHTML = html || '<p style="padding:12px">Aucun symbole trouvé.</p>';
    }
    b.onclick = () => { fill(); p.classList.toggle('open'); }; $('header button', p).onclick = () => p.classList.remove('open'); inp.oninput = fill;
  }

  function tipbar() {
    const main = $('main'); if (!main || $('.tip-bar')) return;
    if (!Object.keys(reg).length && !Object.keys(GL.all).length) return;
    main.insertAdjacentHTML('afterbegin', `<div class="tip-bar"><b class="ic">?</b><div><b>Pour comprendre chaque formule à ton rythme :</b> survole (ou touche) <b>n'importe quelle lettre</b> d'une formule — son rôle s'affiche. Les encadrés <b>Décortiquer</b> ouvrent un pas-à-pas avec la fiche de chaque variable. Le bouton <b>Σ</b> (en bas à droite) donne le dictionnaire de tous les symboles.</div></div>`);
  }

  window.XF = { add: (id, d) => { reg[id] = d; }, fmt, reg };
  window.GLOSS = { init: o => { Object.assign(GL.all, o.all || {}); Object.entries(o.ch || {}).forEach(([c, v]) => { GL.ch[c] = Object.assign(GL.ch[c] || {}, v); }); } };
  addEventListener('DOMContentLoaded', () => { $$('.xf[data-x]').forEach(build); mark(); panel(); tipbar(); });
})();
