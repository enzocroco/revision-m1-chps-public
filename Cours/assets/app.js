/* ===== Cours M1 CHPS — comportements communs ===== */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const PRINT = /[?&]print/.test(location.search);
  const root = document.documentElement;
  /* un seul thème : clair et orangé (le thème sombre a été retiré) */
  root.setAttribute('data-theme', 'light');
  if (PRINT) addEventListener('DOMContentLoaded', () => $$('details').forEach(d => d.open = true));

  /* icônes de l'interface : traits fins en currentColor (jamais d'emoji) */
  const svgi = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  window.ICON = {
    sigma: svgi('<path d="M18 5H7l6 7-6 7h11"/>'),
    search: svgi('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
    more: svgi('<circle cx="5.5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="18.5" cy="12" r="1.2" fill="currentColor"/>'),
    menu: svgi('<path d="M4 7h16M4 12h16M4 17h16"/>')
  };

  /* dock : les boutons (recherche, symboles, options) sont ajoutés par extras.js et xf.js */
  const dock = document.createElement('div'); dock.className = 'dock'; dock.id = 'dock'; document.body.appendChild(dock);

  /* progression */
  const bar = document.createElement('div'); bar.id = 'progress'; document.body.appendChild(bar);
  addEventListener('scroll', () => {
    const h = document.documentElement;
    bar.style.width = (100 * h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + '%';
  }, { passive: true });

  /* bandeau : dernier mot en couleur + autocollant */
  const GLYPH = {
    c0701: '<g fill="#fffdf7" stroke="#121212" stroke-width="3">' + [0, 1, 2].map(i => [0, 1, 2].map(j => `<rect x="${68 + i * 24}" y="${68 + j * 24}" width="18" height="18" rx="3"/>`).join('')).join('') + '</g><path d="M60 100H140M100 60V140" stroke="#121212" stroke-width="3" opacity=".35"/>',
    c0703: [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => `<rect x="${64 + i * 18}" y="${64 + j * 18}" width="18" height="18" fill="hsl(0 0% ${20 + ((i * 4 + j) * 37) % 70}%)" stroke="#121212" stroke-width="2"/>`).join('')).join(''),
    c0704: '<path d="M54 130C70 130 78 66 100 66S130 130 146 130" fill="#fffdf7" stroke="#121212" stroke-width="4"/><path d="M52 130H148" stroke="#121212" stroke-width="4"/><path d="M100 66V130" stroke="#121212" stroke-width="3" stroke-dasharray="4 4"/>',
    c0706: '<g fill="#fffdf7" stroke="#121212" stroke-width="3" stroke-linejoin="round"><polygon points="62,128 100,128 81,92"/><polygon points="100,128 138,128 119,92"/><polygon points="81,92 119,92 100,128"/><polygon points="81,92 119,92 100,58"/></g>',
    idx: '<text x="100" y="118" text-anchor="middle" style="font-size:52px;font-weight:800;fill:#121212">Σ∇</text>'
  };
  const SAY = {
    c0701: 'PARALLÈLE • OPENMP • MPI • AMDAHL • ', c0703: 'IMAGES • PIXELS • MORPHOLOGIE • ARBRES • ',
    c0704: 'STATISTIQUE • ESTIMER • TESTER • P-VALUE • ', c0706: 'ÉLÉMENTS FINIS • MAILLAGE • GALERKIN • ', idx: 'M1 CHPS • RÉVISION DS • TOUT COMPRENDRE • '
  };
  addEventListener('DOMContentLoaded', () => {
    const key = ['c0701', 'c0703', 'c0704', 'c0706'].find(c => document.body.classList.contains(c)) || 'idx';
    const h1 = $('.hero h1');
    if (h1 && !$('.hl', h1)) {
      if (/<br\s*\/?>/i.test(h1.innerHTML)) { const p = h1.innerHTML.split(/<br\s*\/?>/i); h1.innerHTML = p[0] + '<br><span class="hl">' + p.slice(1).join(' ') + '</span>'; }
      else { const w = h1.textContent.trim().split(' '); const last = w.pop(); h1.innerHTML = w.join(' ') + ' <span class="hl">' + last + '</span>'; }
    }
    const inn = $('.hero .in');
    if (inn && SAY[key]) {
      const id = 'sc' + Math.floor(Math.random() * 1e6);
      const wall = getComputedStyle(document.body).getPropertyValue('--wall') || '#f3670e';
      inn.insertAdjacentHTML('afterbegin', `<svg class="sticker" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="${id}" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0"/></defs><circle cx="100" cy="100" r="97" fill="#fffdf7" stroke="#121212" stroke-width="5"/><circle cx="100" cy="100" r="60" style="fill:var(--wall)" stroke="#121212" stroke-width="5"/><text style="font-size:15.5px;fill:#121212"><textPath href="#${id}" textLength="470" lengthAdjust="spacing">${SAY[key]}</textPath></text>${GLYPH[key]}</svg>`);
    }
  });

  /* identifiants de tous les titres (stables d'un chargement à l'autre, quelle que soit la partie affichée) */
  $$('main h2, main h3').forEach((h, i) => { if (!h.id) h.id = 'h' + i; });

  /* trois parties par cours : « Cours », « Exercices / TD / TP » (data-part="td") et « Annales » (data-part="annales").
     Un chapitre sans data-part est du cours. L'attribut data-part de <html> est posé tout de suite par un petit script
     du <head> (pas de flash) ; en impression / PDF (?print) il n'existe pas : tout est affiché. */
  const page0 = location.pathname.split('/').pop();
  const sPart = $$('main section.chap[data-part]');
  const partOf = el => { const s = el.closest('section.chap'); return (s && s.dataset.part) || 'cours'; };
  const LBL_TD = { '0701': 'Exercices', '0703': 'Exercices', '0704': 'Exercices', '0706': 'Exercices' };
  let PART = null;
  if (!PRINT && sPart.length) {
    const nb = p => $$('main section.chap').filter(s => (s.dataset.part || 'cours') === p).length;
    const PARTS = [['cours', 'Cours', nb('cours') + ' chapitres, dont le QCM'], ['td', LBL_TD[(page0.match(/CHPS(\d{4})/) || [])[1]] || 'TD / TP', nb('td') + (nb('td') > 1 ? ' chapitres' : ' chapitre')]];
    if (nb('annales')) PARTS.push(['annales', 'Annales', nb('annales') + (nb('annales') > 1 ? ' chapitres' : ' chapitre')]);
    const connue = p => PARTS.some(x => x[0] === p);
    PART = connue(root.getAttribute('data-part')) ? root.getAttribute('data-part') : 'cours';
    const cible = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (cible && partOf(cible) !== PART) PART = partOf(cible);               // un lien vers un passage d'une autre partie l'ouvre
    root.setAttribute('data-part', PART); store.set('part:' + page0, PART);
    const m0 = $('main');
    const sw = document.createElement('div'); sw.className = 'partsw'; sw.setAttribute('role', 'navigation'); sw.setAttribute('aria-label', 'Partie du cours');
    PARTS.forEach(([p, t, sub]) => {
      const a = document.createElement('a'); a.href = '?partie=' + p; a.innerHTML = t + '<small>' + sub + '</small>';
      if (p === PART) a.setAttribute('aria-current', 'page'); sw.appendChild(a);
    });
    if (m0) {
      m0.insertBefore(sw, m0.firstChild);
      const fin = document.createElement('div'); fin.className = 'partend';
      const nom = PARTS.find(x => x[0] === PART)[1];
      fin.innerHTML = '<span>Fin de la partie <b>' + nom + '</b>.</span>' + PARTS.filter(x => x[0] !== PART).map(x => '<a href="?partie=' + x[0] + '">Ouvrir la partie ' + x[1] + '</a>').join('');
      m0.appendChild(fin);
    }
    /* un lien interne (#…) vers un passage d'une autre partie : on change de partie puis on y va */
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
      const t = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
      if (t && partOf(t) !== PART) { e.preventDefault(); location.href = page0 + '?partie=' + partOf(t) + a.getAttribute('href'); }
    }, true);
    /* les identifiants des titres sont créés ici (après l'analyse de la page) et la partie vient d'être choisie : on se place nous-mêmes sur l'ancre */
    if (cible) { const va = () => cible.scrollIntoView({ behavior: 'instant' }); requestAnimationFrame(va); addEventListener('load', () => setTimeout(va, 120)); }
    window.versPartie = (p, hash) => { location.href = page0 + '?partie=' + p + (hash || ''); };
  }

  /* sommaire automatique */
  const toc = $('nav.toc');
  if (toc) {
    const t = document.createElement('div'); t.className = 't'; t.textContent = 'Sommaire'; toc.appendChild(t);
    if (PART && $('main .partsw')) toc.insertBefore($('main .partsw').cloneNode(true), t);
    const heads = $$('main h2, main h3').filter(h => { const s = h.closest('section.chap'); return !s || s.getClientRects().length; });
    heads.forEach(h => {
      const a = document.createElement('a');
      a.href = '#' + h.id; a.className = h.tagName.toLowerCase();
      const nu = h.querySelector('.num');                                  // numéro de chapitre (peut être « 2b ») : on le retire tel quel
      a.textContent = nu ? h.textContent.replace(nu.textContent, '').trim() : h.textContent.replace(/^\s*\d+\s*/, '');
      toc.appendChild(a); h._a = a;
    });
    /* Suivi de la section courante : la dernière rubrique dont le titre a dépassé 22 % de la hauteur de la fenêtre.
       Le sommaire défile AUSSI tout seul pour garder la rubrique jaune toujours visible. */
    let courant = null;
    const suivre = a => {
      const haut = a.offsetTop, bas = haut + a.offsetHeight, marge = 70;
      if (haut < toc.scrollTop + marge || bas > toc.scrollTop + toc.clientHeight - marge)
        toc.scrollTo({ top: Math.max(0, haut - toc.clientHeight / 2 + a.offsetHeight / 2), behavior: 'smooth' });
    };
    const maj = () => {
      let cur = heads[0];
      for (const h of heads) {
        if (!h.getClientRects().length) continue;               // titre masqué (dans un bloc replié) : on l'ignore
        if (h.getBoundingClientRect().top <= innerHeight * 0.22) cur = h; else break;
      }
      const a = cur._a;
      if (a !== courant) { if (courant) courant.classList.remove('on'); a.classList.add('on'); courant = a; suivre(a); }
    };
    addEventListener('scroll', maj, { passive: true });         // une soixantaine de titres : le calcul est quasi gratuit
    addEventListener('resize', maj);
    maj();
  }

  /* check-lists persistantes */
  const page = location.pathname.split('/').pop();
  $$('ul.chk').forEach((ul, u) => {
    $$('li', ul).forEach((li, i) => {
      const key = `chk:${page}:${u}:${i}`;
      if (store.get(key) === '1') li.classList.add('done');
      li.onclick = () => { li.classList.toggle('done'); store.set(key, li.classList.contains('done') ? '1' : '0'); };
    });
  });

  /* formules */
  function math() {
    if (window.renderMathInElement) {
      renderMathInElement(document.body, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
        throwOnError: false, ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
      });
    }
  }
  addEventListener('DOMContentLoaded', math);
  /* Une formule en ligne plus large que l'écran (petit écran) défile sur place au lieu d'élargir toute la page. */
  function fitMath() {
    const lim = document.documentElement.clientWidth - 6, ks = $$('main .katex').filter(k => !k.closest('.katex-display'));
    ks.forEach(k => k.classList.remove('scrollx'));
    ks.forEach(k => { if (k.getBoundingClientRect().right > lim) k.classList.add('scrollx'); });
  }
  let tFit; const planFit = () => { clearTimeout(tFit); tFit = setTimeout(fitMath, 150); };
  addEventListener('load', planFit); addEventListener('resize', planFit);
  addEventListener('DOMContentLoaded', () => setTimeout(fitMath, 500));
  document.addEventListener('toggle', planFit, true);                  // un bloc replié qu'on ouvre change la mise en page
  addEventListener('beforeprint', () => $$('details').forEach(d => d.open = true));
})();

/* ===== petits outils de tracé (SVG) ===== */
window.Plot = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function gammaln(x) {
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015;
    for (let j = 0; j < 6; j++) s += c[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  const D = {
    gammaln,
    normal: x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI),
    t: (x, v) => Math.exp(gammaln((v + 1) / 2) - gammaln(v / 2)) / Math.sqrt(v * Math.PI) * Math.pow(1 + x * x / v, -(v + 1) / 2),
    chi2: (x, k) => x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.log(2) - gammaln(k / 2))
  };
  function chart(host, o) {
    const W = o.w || 640, H = o.h || 260, p = Object.assign({ l: 42, r: 18, t: 14, b: 36 }, o.pad || {});
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, role: 'img' });
    const X = x => p.l + (x - o.xmin) / (o.xmax - o.xmin) * (W - p.l - p.r);
    const Y = y => H - p.b - (y - o.ymin) / (o.ymax - o.ymin) * (H - p.t - p.b);
    const api = { svg, X, Y, W, H, p };
    api.axes = function () {
      (o.xticks || []).forEach(t => {
        el('line', { x1: X(t.v ?? t), x2: X(t.v ?? t), y1: Y(o.ymin), y2: Y(o.ymin) + 5, class: 'ln' }, svg);
        const tx = el('text', { x: X(t.v ?? t), y: Y(o.ymin) + 20, 'text-anchor': 'middle', class: 'lt' }, svg); tx.textContent = t.l ?? t;
      });
      (o.yticks || []).forEach(t => {
        el('line', { x1: X(o.xmin) - 5, x2: X(o.xmin), y1: Y(t.v ?? t), y2: Y(t.v ?? t), class: 'ln' }, svg);
        const tx = el('text', { x: X(o.xmin) - 9, y: Y(t.v ?? t) + 4, 'text-anchor': 'end', class: 'lt' }, svg); tx.textContent = t.l ?? t;
      });
      el('line', { x1: X(o.xmin), x2: X(o.xmax), y1: Y(o.ymin), y2: Y(o.ymin), class: 'ln' }, svg);
      el('line', { x1: X(o.xmin), x2: X(o.xmin), y1: Y(o.ymin), y2: Y(o.ymax), class: 'ln' }, svg);
      if (o.xlabel) { const t = el('text', { x: W - p.r, y: H - 4, 'text-anchor': 'end', class: 'lt' }, svg); t.textContent = o.xlabel; }
      if (o.ylabel) { const t = el('text', { x: p.l + 6, y: p.t + 8, class: 'lt' }, svg); t.textContent = o.ylabel; }
    };
    api.pts = (f, a, b, n = 240) => { const r = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; r.push([X(x), Y(f(x))]); } return r; };
    api.curve = (f, cls = 'a1', a = o.xmin, b = o.xmax) => el('path', { d: 'M' + api.pts(f, a, b).map(q => q.join(',')).join('L'), class: cls }, svg);
    api.area = (f, a, b, cls = 'rej') => {
      const q = api.pts(f, a, b, 120);
      return el('path', { d: `M${X(a)},${Y(0)}L` + q.map(z => z.join(',')).join('L') + `L${X(b)},${Y(0)}Z`, class: cls }, svg);
    };
    api.line = (x1, y1, x2, y2, cls = 'ln dash') => el('line', { x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), class: cls }, svg);
    api.text = (x, y, s, attrs = {}) => { const t = el('text', Object.assign({ x: X(x), y: Y(y) }, attrs), svg); t.textContent = s; return t; };
    api.px = (x, y, s, attrs = {}) => { const t = el('text', Object.assign({ x, y }, attrs), svg); t.textContent = s; return t; };
    host.appendChild(svg);
    return api;
  }
  return { chart, D, el };
})();
