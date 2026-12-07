/* Formules décortiquées + glossaire — CHPS0704 (inférence statistique) */
(function () {
  const R = String.raw, F = XF.fmt;
  const erf = x => { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + .3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return s * y; };
  const Phi = z => .5 * (1 + erf(z / Math.SQRT2));
  const qn = p => { let a = -8, b = 8; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; Phi(m) < p ? a = m : b = m; } return (a + b) / 2; };
  const qt = (p, v) => { const z = qn(p), z2 = z * z; return z + z * (z2 + 1) / (4 * v) + z * (5 * z2 * z2 + 16 * z2 + 3) / (96 * v * v) + z * (3 * z2 * z2 * z2 + 19 * z2 * z2 + 17 * z2 - 15) / (384 * v ** 3); };
  const qc = (p, v) => { const z = qn(p), a = 2 / (9 * v); return v * Math.pow(1 - a + z * Math.sqrt(a), 3); };
  const LV = { opts: [{ v: .10, l: '90 %' }, { v: .05, l: '95 %' }, { v: .02, l: '98 %' }, { v: .01, l: '99 %' }] };
  const lvl = (k, label, val) => ({ k, label, opts: LV.opts, val });

  /* ---------------- 1. EQM ---------------- */
  XF.add('eqm', {
    title: "l'erreur quadratique moyenne",
    tex: R`[[R|R(T)]] \;=\; \mathbb E\!\left[\big(\,[[T|T]]-[[th|\theta]]\,\big)^{2}\right] \;=\; [[V|\mathrm{Var}(T)]] \;+\; [[b|b(T)^{2}]]`,
    say: "L'erreur moyenne (au carré) d'un estimateur se coupe en deux : **à quel point il bouge** d'un tirage à l'autre, et **de combien il vise à côté** en moyenne (le biais), au carré.",
    vars: {
      R: { n: "EQM (risque quadratique)", what: "l'erreur typique qu'on commet en utilisant $T$ pour deviner $\\theta$, mesurée en carré.", r: "c'est la **note de qualité** d'un estimateur : plus elle est petite, meilleur il est.", e: "Si $R$ baisse, l'estimateur est plus précis. Comparer deux estimateurs = comparer leurs $R$.", u: "unité² (si $\\theta$ est une taille en m, $R$ est en m²)." },
      T: { n: "l'estimateur", what: "une formule appliquée aux données, par exemple la moyenne $\\bar X_n$ ou $S_n^2$.", r: "c'est l'objet qu'on évalue.", e: "Changer d'estimateur change $R$ (c'est tout l'intérêt de la comparaison).", w: "$T$ est **aléatoire** : il change à chaque tirage de l'échantillon." },
      th: { n: "le vrai paramètre", what: "la valeur inconnue qu'on cherche (la vraie moyenne $\\mu$, la vraie variance $\\sigma^2$…).", r: "la **cible**. $T-\\theta$ est l'erreur commise sur un tirage.", w: "$\\theta$ n'est pas aléatoire : il est juste inconnu." },
      V: { n: "variance de l'estimateur", what: "à quel point $T$ change d'un échantillon à l'autre.", r: "mesure l'**instabilité** de l'estimateur.", e: "Elle grandit quand les données sont très dispersées ($\\sigma$ grand) ou quand $n$ est petit." },
      b: { n: "biais au carré", what: "$b(T)=E(T)-\\theta$ : l'écart **moyen** entre ce que donne $T$ et la cible.", r: "mesure l'**erreur systématique** (viser toujours trop haut ou trop bas).", e: "Un estimateur sans biais a $b=0$ : alors $R=\\mathrm{Var}(T)$.", w: "On élève au carré pour que +2 et −2 ne s'annulent pas." }
    },
    steps: [
      { on: ['R'], t: "{{R}} est la note qu'on veut calculer : l'erreur typique de l'estimateur." },
      { on: ['T', 'th'], t: "{{T}} est ce qu'on calcule avec les données, {{th}} la vérité inconnue. $T-\\theta$ est l'erreur sur **un** tirage. On la met au carré (pour que les erreurs positives et négatives ne se compensent pas) puis on fait la **moyenne $E[\\,\\cdot\\,]$** sur tous les tirages possibles." },
      { on: ['V'], t: "1<sup>re</sup> source d'erreur : {{V}}. L'estimateur est instable, il donne des résultats très différents d'un échantillon à l'autre." },
      { on: ['b'], t: "2<sup>e</sup> source : {{b}}. L'estimateur vise à côté de la cible, **en moyenne**. Total = instabilité + décalage². Un bon estimateur est à la fois peu instable et peu décalé." }
    ],
    live: { title: "Fais varier les deux sources d'erreur", vars: [{ k: 'V', label: R`$\mathrm{Var}(T)$`, min: 0, max: 4, step: .1, val: 1 }, { k: 'b', label: R`biais $b(T)$`, min: -2, max: 2, step: .1, val: 1 }],
      out: (v, c, f) => `{{R}} = {{V}} + {{b}} = <b class="${c('V')}">${f(v.V, 1)}</b> + (<b class="${c('b')}">${f(v.b, 1)}</b>)² = <span class="big"><b class="${c('R')}">${f(v.V + v.b * v.b, 2)}</b></span><br>${Math.abs(v.b) < .05 ? "Biais nul : l'erreur vient **uniquement** de la dispersion." : (v.b * v.b > v.V ? "Le **biais domine** : réduire la dispersion ne suffirait pas." : "La **dispersion domine** : un échantillon plus grand aiderait.")}` }
  });

  /* ---------------- 2. variance empirique ---------------- */
  XF.add('var-emp', {
    title: "la variance empirique $S_n^2$",
    tex: R`[[S|S_n^{2}]] \;=\; \dfrac{1}{[[n|n]]}\,[[sum|\sum_{i=1}^{n}]]\,\big(\,[[X|X_i]]-[[xb|\bar X_n]]\,\big)^{2}`,
    say: "On regarde de combien chaque observation s'écarte de la moyenne, on met au carré, on additionne et on **moyenne** : c'est l'écart carré moyen autour de la moyenne.",
    vars: {
      S: { n: "variance empirique (diviseur $n$)", what: "un estimateur de la variance $\\sigma^2$ de la population.", r: "mesure la dispersion des données de l'échantillon.", e: "Grande si les données sont étalées, nulle si elles sont toutes égales.", w: "Elle est **biaisée** : $E(S_n^2)=\\frac{n-1}{n}\\sigma^2$, elle sous-estime un peu. Pour un estimateur sans biais, on divise par $n-1$." },
      n: { n: "taille de l'échantillon", what: "le nombre d'observations.", r: "le diviseur : on fait une **moyenne** des carrés des écarts.", e: "Plus $n$ est grand, plus le biais ($\\sigma^2/n$) devient négligeable." },
      sum: { n: "somme sur toutes les observations", what: "$\\sum_{i=1}^{n}$ veut dire « additionne pour $i=1$, puis $2$… jusqu'à $n$ ».", r: "on cumule les écarts carrés de **chaque** observation.", w: "$i$ est juste un compteur (un indice), il n'a pas de signification physique." },
      X: { n: "la i-ème observation", what: "$X_i$ est la valeur mesurée pour l'individu numéro $i$ ($i=1,\\dots,n$).", r: "c'est la donnée brute dont on mesure l'écart à la moyenne." },
      xb: { n: "moyenne empirique", what: "$\\bar X_n=\\frac1n\\sum X_i$, la moyenne de l'échantillon.", r: "le **centre** autour duquel on mesure la dispersion.", w: "C'est elle (et pas $\\mu$, inconnu) qu'on soustrait : c'est ce qui crée le biais en $\\frac{n-1}{n}$." }
    },
    steps: [
      { on: ['X', 'xb'], t: "$X_i-\\bar X_n$ : l'**écart** de l'observation $i$ à la moyenne. Positif si elle est au-dessus, négatif en dessous." },
      { on: ['X', 'xb'], t: "On met cet écart **au carré** : tout devient positif et les grands écarts comptent beaucoup plus (un écart de 3 pèse 9, un écart de 1 pèse 1)." },
      { on: ['sum'], t: "{{sum}} : on additionne ces carrés pour **toutes** les observations." },
      { on: ['n'], t: "On divise par {{n}} pour obtenir une **moyenne** des carrés. Variante $S_{n-1}^2$ : on divise par $n-1$ (sans biais)." }
    ],
    live: { title: "Combien $S_n^2$ sous-estime-t-elle ?", vars: [{ k: 'n', label: R`$n$`, min: 2, max: 60, step: 1, val: 5 }],
      out: (v, c, f) => `Facteur $\\frac{n-1}{n}$ = <b class="${c('n')}">${f((v.n - 1) / v.n, 3)}</b> : en moyenne $S_n^2$ vaut <b>${f(100 * (v.n - 1) / v.n, 1)} %</b> de $\\sigma^2$ (sous-estimation de <b>${f(100 / v.n, 1)} %</b>).<br>Avec $S_{n-1}^2$ le facteur vaut exactement 1.` }
  });

  /* ---------------- 3. moments ---------------- */
  XF.add('moments', {
    title: "méthode des moments",
    tex: R`\begin{gathered}[[mk|m_k]] = [[E|\mathbb E\,(X^{k})]] \qquad\text{et}\qquad [[mp|m'_k]] = [[emp|\dfrac{1}{n}\sum_{i=1}^{n}X_i^{\,k}]]\\[10pt]\Longrightarrow\quad [[eq|m_k=m'_k]]\end{gathered}`,
    say: "On calcule le même nombre de deux façons : par la **théorie** (en fonction des paramètres inconnus) et par les **données** (une vraie moyenne). Puis on les égale et on résout.",
    vars: {
      mk: { n: "moment théorique d'ordre k", what: "le nom du nombre $E(X^k)$ : $m_1$ est la moyenne, $m_2$ sert à retrouver la variance…", r: "il dépend des **paramètres** de la loi (ex. $m_1=1/\\lambda$ pour une loi exponentielle)." },
      E: { n: "espérance de $X^k$", what: "la moyenne « théorique » de $X$ élevé à la puissance $k$.", r: "ce qu'on **prévoit** d'après le modèle.", w: "$k$ est une puissance (1, 2, 3…), pas un indice d'observation." },
      mp: { n: "moment empirique d'ordre k", what: "la même grandeur mais calculée sur **vos données**.", r: "c'est un nombre connu une fois l'échantillon observé." },
      emp: { n: "moyenne des $X_i^k$", what: "on élève chaque observation à la puissance $k$, puis on fait la moyenne.", r: "pour $k=1$ on retrouve $\\bar X$ ; pour $k=2$ la moyenne des carrés.", e: "Plus $n$ est grand, plus ce nombre est proche du moment théorique (loi des grands nombres)." },
      eq: { n: "l'équation à résoudre", what: "moment théorique = moment empirique.", r: "donne une équation (ou un système) dont les **inconnues sont les paramètres**.", w: "Il faut autant d'équations que de paramètres à estimer." }
    },
    steps: [
      { on: ['mk', 'E'], t: "Côté théorie : {{E}} est calculable à partir de la loi supposée. Il contient les paramètres inconnus." },
      { on: ['mp', 'emp'], t: "Côté données : {{emp}} se calcule avec l'échantillon. C'est un nombre." },
      { on: ['eq'], t: "On **égale** les deux : {{eq}}. Un paramètre inconnu = une équation à résoudre." },
      { on: ['mk', 'mp'], t: "Exemple : loi exponentielle, $m_1=\\frac1\\lambda$ ; $m_1'=\\bar X$ ; donc $\\frac1\\lambda=\\bar X$ et $\\hat\\lambda=\\frac1{\\bar X}$." }
    ]
  });

  /* ---------------- 4. vraisemblance ---------------- */
  XF.add('vraisemblance', {
    title: "vraisemblance et log-vraisemblance",
    tex: R`\begin{aligned}[[L|L_\theta(X_1,\dots,X_n)]] &= [[prod|\prod_{i=1}^{n}]]\; [[f|f_\theta(X_i)]]\\[6pt] [[ell|\ell_\theta]] &= \ln L_\theta = [[sum|\sum_{i=1}^{n}]]\ln f_\theta(X_i)\\[6pt] [[hat|\hat\theta_n]] &= \arg\max_\theta\, L_\theta\end{aligned}`,
    say: "La **vraisemblance** mesure à quel point les données observées sont plausibles pour une valeur de $\\theta$. On choisit le $\\theta$ qui les rend **le plus plausibles**.",
    vars: {
      L: { n: "vraisemblance", what: "un nombre qui dépend de $\\theta$ : la « probabilité » d'avoir obtenu **exactement** vos données si le paramètre vaut $\\theta$.", r: "c'est la fonction qu'on veut rendre maximale.", e: "Grande = ces données sont plausibles avec ce $\\theta$.", w: "Ce n'est **pas** une probabilité sur $\\theta$ : $\\theta$ est la variable, les données sont fixées." },
      prod: { n: "produit sur les observations", what: "$\\prod_{i=1}^n$ = « multiplie pour $i=1$ jusqu'à $n$ ».", r: "les observations sont **indépendantes** : la probabilité de toutes les avoir = le produit des probabilités de chacune." },
      f: { n: "densité (ou loi) de $X_i$", what: "$f_\\theta(x)$ : la loi supposée, avec son paramètre $\\theta$ (densité si continu, probabilité si discret).", r: "dit à quel point la valeur observée $X_i$ est plausible pour ce $\\theta$." },
      ell: { n: "log-vraisemblance", what: "le logarithme de $L_\\theta$.", r: "même maximum que $L$ (le log est croissant) mais **beaucoup plus simple** à dériver.", e: "Elle est utilisée pour calculer l'EMV : on résout $\\ell'(\\theta)=0$." },
      sum: { n: "somme", what: "le log transforme le produit en somme : $\\ln(ab)=\\ln a+\\ln b$.", r: "c'est pour ça que le log simplifie les calculs." },
      hat: { n: "estimateur du maximum de vraisemblance", what: "$\\hat\\theta_n$ : la valeur de $\\theta$ qui maximise $L_\\theta$ (« argmax »).", r: "le résultat qu'on cherche.", w: "$\\arg\\max$ renvoie **où** le max est atteint (la valeur de $\\theta$), pas la valeur du max." }
    },
    steps: [
      { on: ['f'], t: "Pour **une** observation $X_i$, {{f}} dit à quel point elle est plausible si le paramètre vaut $\\theta$." },
      { on: ['prod', 'L'], t: "Observations indépendantes ⇒ on **multiplie** : {{L}} est la plausibilité de tout l'échantillon." },
      { on: ['ell', 'sum'], t: "Un produit est pénible à dériver : on prend le **logarithme**, qui le change en {{sum}}. On maximise {{ell}} au lieu de $L$ (même résultat)." },
      { on: ['hat'], t: "{{hat}} est la valeur de $\\theta$ qui rend le tout maximal : en pratique on résout $\\frac{d\\ell}{d\\theta}=0$ puis on vérifie que c'est un maximum." }
    ]
  });

  /* ---------------- 5. EMV Bernoulli ---------------- */
  XF.add('mv-bern', {
    title: "EMV d'une loi de Bernoulli",
    tex: R`\begin{gathered}\ell_p'=\dfrac{[[s|\textstyle\sum_{i}X_i]]}{[[p|p]]}-\dfrac{[[nm|n-\textstyle\sum_{i}X_i]]}{[[q|1-p]]}=0 \\[10pt]\Longrightarrow\;\; [[ph|\hat p_n=\dfrac{1}{n}\textstyle\sum_{i}X_i]]\end{gathered}`,
    say: "On dérive la log-vraisemblance en $p$ : le terme « succès » pousse $p$ vers le haut, le terme « échecs » vers le bas. Ils s'équilibrent quand $p$ égale la **fréquence observée**.",
    vars: {
      s: { n: "nombre de succès", what: "$\\sum X_i$ avec $X_i\\in\\{0,1\\}$ : on compte les 1.", r: "c'est le nombre de « réussites » observées.", e: "Plus il y a de succès, plus $\\hat p$ est grand." },
      p: { n: "probabilité de succès", what: "le paramètre inconnu de la loi de Bernoulli ($0<p<1$).", r: "sous le dénominateur : la dérivée de $\\ln p$ vaut $1/p$." },
      nm: { n: "nombre d'échecs", what: "$n-\\sum X_i$ : le nombre d'observations qui valent 0.", r: "le terme « échecs » de la dérivée." },
      q: { n: "probabilité d'échec", what: "$1-p$.", r: "la dérivée de $\\ln(1-p)$ vaut $-\\frac1{1-p}$ (d'où le signe moins devant la fraction).", w: "Ne pas oublier ce signe moins." },
      ph: { n: "p chapeau, fréquence observée", what: "le résultat : la proportion de succès dans l'échantillon.", r: "l'estimateur du maximum de vraisemblance de $p$ (identique à la méthode des moments).", e: "7 succès sur 10 ⇒ $\\hat p=0{,}7$." }
    },
    steps: [
      { on: ['s', 'p'], t: "Premier terme : {{s}} divisé par {{p}}. Il **augmente** quand $p$ diminue : il tire $p$ vers le haut." },
      { on: ['nm', 'q'], t: "Second terme : {{nm}} divisé par {{q}}. Il tire $p$ vers le bas." },
      { on: ['s', 'nm', 'p', 'q'], t: "On pose $=0$ : les deux forces s'équilibrent. En multipliant par $p(1-p)$ on obtient $\\sum X_i-np=0$." },
      { on: ['ph'], t: "Donc {{ph}} : la **fréquence des succès**. Intuitif, et maintenant démontré." }
    ],
    live: { title: "Où est le maximum ?", vars: [{ k: 'n', label: R`$n$`, min: 5, max: 100, step: 1, val: 10 }, { k: 'k', label: R`succès $\sum X_i$`, min: 0, max: 100, step: 1, val: 7 }],
      out: (v, c, f) => { const k = Math.min(v.k, v.n); return `Avec <b>${k}</b> succès sur <b>${v.n}</b> : $\\hat p$ = ${k}/${v.n} = <span class="big"><b class="${c('ph')}">${f(k / v.n, 3)}</b></span>`; } }
  });

  /* ---------------- 6. EMV normale ---------------- */
  XF.add('mv-normal', {
    title: "log-vraisemblance d'une loi normale",
    tex: R`[[ell|\ell(\mu,\sigma^2)]] \;=\; [[c1|-\tfrac n2\ln(2\pi)]]\;\; [[c2|-\tfrac n2\ln\sigma^2]]\;\; [[c3|-\tfrac{1}{2\sigma^{2}}\sum_{i=1}^{n}(X_i-\mu)^{2}]]`,
    say: "Trois morceaux : une constante qui ne dépend d'aucun paramètre, un terme qui pénalise une grande variance, et un terme « moindres carrés » qui mesure l'écart des données à $\\mu$.",
    vars: {
      ell: { n: "log-vraisemblance", what: "$\\ln$ du produit des densités normales de tous les $X_i$.", r: "la fonction à maximiser en $\\mu$ et en $\\sigma^2$ (deux paramètres → deux dérivées)." },
      c1: { n: "terme constant", what: "$-\\frac n2\\ln(2\\pi)$ ne contient ni $\\mu$ ni $\\sigma^2$.", r: "il vient du facteur $\\frac1{\\sqrt{2\\pi\\sigma^2}}$ de la densité. Il n'a **aucun effet** sur l'argmax.", w: "On peut l'ignorer dans les dérivées (il disparaît)." },
      c2: { n: "terme en $\\ln\\sigma^2$", what: "$-\\frac n2\\ln\\sigma^2$.", r: "il **punit** une grande variance : une loi très étalée donne une faible densité à chaque point.", e: "Si $\\sigma^2$ augmente, ce terme **diminue** (la loi s'étale)." },
      c3: { n: "terme des écarts à $\\mu$", what: "$\\sum(X_i-\\mu)^2$ : somme des carrés des écarts entre les données et $\\mu$.", r: "il **punit** un $\\mu$ éloigné des données ; il est minimal (donc $\\ell$ maximal) pour $\\mu=\\bar X$.", e: "Divisé par $2\\sigma^2$ : une grande variance rend ce terme moins pénalisant." }
    },
    steps: [
      { on: ['c1'], t: "{{c1}} est une constante : on peut l'oublier." },
      { on: ['c3'], t: "{{c3}} : pour maximiser $\\ell$ en $\\mu$ il faut **minimiser** la somme des carrés d'écarts ⇒ $\\hat\\mu=\\bar X$ (moindres carrés)." },
      { on: ['c2', 'c3'], t: "En $\\sigma^2$, les deux termes se **disputent** : {{c2}} préfère une petite variance, {{c3}} une grande. Leur équilibre donne $\\hat\\sigma^2=\\frac1n\\sum(X_i-\\bar X)^2=S_n^2$." }
    ]
  });

  /* ---------------- 7. Student ---------------- */
  XF.add('student-def', {
    title: "la loi de Student $T_n$",
    tex: R`T_n \;=\; \dfrac{[[X|X]]}{\sqrt{\,[[chi|\chi^2_n]]\,/\,[[nu|n]]\,}}`,
    say: "Une normale divisée par l'**écart-type estimé** : comme on ne connaît pas $\\sigma$, on le remplace par une estimation, ce qui élargit les queues de la loi.",
    vars: {
      X: { n: "une loi normale centrée réduite", what: "$X\\sim\\mathcal N(0,1)$.", r: "le numérateur : c'est la partie « bien comportée »." },
      chi: { n: "khi-deux à $n$ degrés de liberté", what: "$\\chi^2_n=X_1^2+\\dots+X_n^2$, somme des carrés de $n$ normales centrées réduites **indépendantes**.", r: "représente l'incertitude sur l'écart-type : $\\chi^2/n$ estime la variance.", w: "Toujours **positive**, asymétrique. Indépendante de $X$." },
      nu: { n: "degrés de liberté", what: "le nombre de normales sommées (ici $n$).", r: "contrôle la forme : plus il est grand, plus $T_n$ ressemble à une normale.", e: "$n\\to\\infty$ ⇒ $\\chi^2_n/n\\to1$ ⇒ $T_n\\to X\\sim\\mathcal N(0,1)$.", u: "entier ≥ 1 (en pratique $n-1$ dans nos IC)." }
    },
    steps: [
      { on: ['X'], t: "Au numérateur, une normale {{X}} classique." },
      { on: ['chi', 'nu'], t: "Au dénominateur, $\\sqrt{\\chi^2_n/n}$ est une **racine de variance estimée** : toujours positive, proche de 1." },
      { on: ['chi', 'nu', 'X'], t: "Quand $n$ est petit, le dénominateur fluctue : il peut être très petit et rendre $T_n$ très grand ⇒ **queues plus lourdes** que la normale ⇒ intervalles plus larges. Quand $n$ grandit, tout rentre dans l'ordre." }
    ]
  });

  /* ---------------- 8. définition IC ---------------- */
  XF.add('ic-def', {
    title: "définition d'un intervalle de confiance",
    tex: R`[[P|P_\theta]]\Big(\,[[Lm|L^-(X_n)]]\;\le\;[[th|\theta]]\;\le\;[[Lp|L^+(X_n)]]\,\Big)\;\ge\;[[lv|1-\alpha]]`,
    say: "On construit à partir des données **deux bornes aléatoires** qui, avec une probabilité d'au moins $1-\\alpha$ (avant le tirage), encadrent la vraie valeur $\\theta$.",
    vars: {
      P: { n: "probabilité", what: "calculée **avant** de tirer l'échantillon, sur tous les échantillons possibles.", r: "dit à quelle fréquence la méthode « réussit »." },
      Lm: { n: "borne inférieure", what: "$L^-(X_n)$ : une fonction des données, donc **aléatoire**.", r: "le bas de l'intervalle." },
      th: { n: "le vrai paramètre", what: "une valeur fixe mais inconnue.", r: "ce qu'on veut encadrer.", w: "C'est l'**intervalle** qui bouge, pas $\\theta$ !" },
      Lp: { n: "borne supérieure", what: "$L^+(X_n)$ : aléatoire elle aussi.", r: "le haut de l'intervalle." },
      lv: { n: "niveau de confiance", what: "$1-\\alpha$, par exemple $0{,}95$.", r: "la proportion d'intervalles construits de cette façon qui contiennent $\\theta$.", e: "Si on veut plus de confiance ($0{,}99$), l'intervalle s'élargit.", u: "entre 0 et 1 ($\\alpha$ = risque d'erreur, par ex. $0{,}05$)." }
    },
    steps: [
      { on: ['Lm', 'Lp'], t: "{{Lm}} et {{Lp}} sont calculées **à partir de l'échantillon** : elles changent à chaque tirage." },
      { on: ['th'], t: "{{th}} ne bouge pas. La question : est-il « pris » entre les deux bornes ?" },
      { on: ['P', 'lv'], t: "{{P}} de l'événement « {{th}} est entre les bornes » vaut au moins {{lv}}. Sur 100 échantillons, environ $100(1-\\alpha)$ intervalles contiennent $\\theta$." }
    ]
  });

  /* ---------------- 9. IC moyenne sigma connu ---------------- */
  XF.add('ic-z', {
    title: "IC d'une moyenne ($\\sigma$ connu)",
    tex: R`[[xb|\bar X_n]] \;\pm\; [[z|z_{\alpha/2}]]\;\dfrac{[[sg|\sigma]]}{\sqrt{[[n|n]]}}`,
    say: "**Centre ± marge.** Le centre est la moyenne observée ; la marge est l'écart-type de la moyenne ($\\sigma/\\sqrt n$) multiplié par un coefficient qui dépend du niveau de confiance.",
    vars: {
      xb: { n: "moyenne empirique", what: "la moyenne des $n$ observations.", r: "le **centre** de l'intervalle, notre meilleure estimation de $\\mu$.", e: "Si $\\bar X$ augmente, tout l'intervalle se décale vers la droite sans changer de largeur." },
      z: { n: "quantile de la loi normale", what: "$z_{\\alpha/2}$ : le nombre tel que $P(Z>z_{\\alpha/2})=\\alpha/2$ pour $Z\\sim\\mathcal N(0,1)$.", r: "le **coefficient de sécurité** : plus on veut être confiant, plus on prend large.", e: "90 % → 1,645 ; 95 % → 1,96 ; 98 % → 2,33 ; 99 % → 2,576.", u: "se lit dans la table de la loi normale." },
      sg: { n: "écart-type de la population (connu)", what: "la dispersion des données individuelles, **donnée par l'énoncé**.", r: "plus les données sont dispersées, plus la marge est grande.", e: "$\\sigma$ ×2 ⇒ marge ×2.", w: "L'énoncé peut donner la **variance** $\\sigma^2$ : prendre la racine !" },
      n: { n: "taille de l'échantillon", what: "le nombre d'observations.", r: "sous la racine : la précision s'améliore en $1/\\sqrt n$.", e: "$n$ ×4 ⇒ marge ÷2. Diviser la marge par 10 demande 100 fois plus de données." }
    },
    steps: [
      { on: ['xb'], t: "On part de {{xb}}, la moyenne observée : c'est le **centre**." },
      { on: ['sg', 'n'], t: "$\\dfrac{\\sigma}{\\sqrt n}$ est l'**écart-type de la moyenne** : combien la moyenne d'un échantillon fluctue autour de $\\mu$. Elle diminue avec {{n}}." },
      { on: ['z'], t: "On multiplie par {{z}} pour garantir le niveau : environ 2 écarts-types pour 95 %." },
      { on: ['xb', 'z', 'sg', 'n'], t: "Le symbole ± donne les **deux bornes** : centre − marge et centre + marge." }
    ],
    live: { title: "Joue avec l'intervalle", vars: [{ k: 'n', label: R`$n$`, min: 2, max: 400, step: 1, val: 10 }, { k: 'sg', label: R`$\sigma$`, min: .5, max: 20, step: .5, val: 5 }, lvl('a', 'niveau', .05)],
      out: (v, c, f) => { const z = qn(1 - v.a / 2), m = z * v.sg / Math.sqrt(v.n), x = 50; return `{{z}} = <b class="${c('z')}">${f(z, 3)}</b> · marge = ${f(z, 3)} × ${f(v.sg, 1)} / √${v.n} = <span class="big">${f(m, 2)}</span><br>Avec {{xb}} = 50 : IC = [ <b>${f(x - m, 2)}</b> ; <b>${f(x + m, 2)}</b> ] (largeur ${f(2 * m, 2)})`; } }
  });

  /* ---------------- 10. IC moyenne sigma inconnu ---------------- */
  XF.add('ic-t', {
    title: "IC d'une moyenne ($\\sigma$ inconnu)",
    tex: R`[[xb|\bar X_n]] \;\pm\; [[t|t_{n-1;\,\alpha/2}]]\;\dfrac{[[s|S_{n-1}]]}{\sqrt{[[n|n]]}}`,
    say: "Même structure que précédemment, mais comme $\\sigma$ est **inconnu** on le remplace par son estimation $S_{n-1}$ et on utilise la loi de **Student** : le coefficient est un peu plus grand.",
    vars: {
      xb: { n: "moyenne empirique", what: "la moyenne de l'échantillon.", r: "le centre de l'intervalle." },
      t: { n: "quantile de Student", what: "$t_{n-1;\\alpha/2}$ : quantile de la loi $T_{n-1}$ (Student à $n-1$ degrés de liberté).", r: "le coefficient de sécurité, **plus grand** que $z$ pour compenser l'ignorance de $\\sigma$.", e: "$n$ petit ⇒ $t$ très supérieur à $z$ ; $n\\to\\infty$ ⇒ $t\\to z$.", u: "se lit dans la table de Student, ligne $n-1$.", w: "Le degré de liberté est $n-1$, pas $n$." },
      s: { n: "écart-type empirique", what: "$S_{n-1}=\\sqrt{\\frac1{n-1}\\sum(X_i-\\bar X)^2}$ calculé sur l'échantillon.", r: "remplace $\\sigma$ (inconnu).", w: "Attention au diviseur $n-1$ (en Python : `ddof=1`)." },
      n: { n: "taille de l'échantillon", what: "le nombre d'observations.", r: "intervient deux fois : dans $\\sqrt n$ **et** dans les degrés de liberté $n-1$." }
    },
    steps: [
      { on: ['s'], t: "On ne connaît pas $\\sigma$ : on le remplace par {{s}}, calculé sur les données." },
      { on: ['t', 'n'], t: "Ce remplacement ajoute de l'incertitude. La loi correcte n'est plus la normale mais la **Student à $n-1$ d.d.l.**, dont les queues sont plus lourdes ⇒ le coefficient {{t}} est plus grand que $z$." },
      { on: ['xb', 't', 's', 'n'], t: "Même construction « centre ± marge ». L'intervalle est donc **plus large** que si $\\sigma$ était connu." }
    ],
    live: { title: "Student contre normale", vars: [{ k: 'n', label: R`$n$`, min: 2, max: 100, step: 1, val: 10 }, { k: 's', label: R`$S_{n-1}$`, min: .5, max: 20, step: .5, val: 5 }, lvl('a', 'niveau', .05)],
      out: (v, c, f) => { const t = qt(1 - v.a / 2, v.n - 1), z = qn(1 - v.a / 2), m = t * v.s / Math.sqrt(v.n); return `{{t}} ≈ <b class="${c('t')}">${f(t, 3)}</b> (contre $z$ = ${f(z, 3)}) · marge = ${f(m, 2)}<br>Avec {{xb}} = 50 : IC ≈ [ <b>${f(50 - m, 2)}</b> ; <b>${f(50 + m, 2)}</b> ]<br>À $\\sigma$ connu la marge aurait été ${f(z * v.s / Math.sqrt(v.n), 2)} : on « paie » ${f(100 * (t / z - 1), 0)} % d'ignorance de $\\sigma$.`; } }
  });

  /* ---------------- 11. IC variance ---------------- */
  XF.add('ic-var', {
    title: "IC d'une variance",
    tex: R`\sigma^{2}\in\left[\;\dfrac{[[k|(n-1)]]\,[[s2|S^{2}]]}{[[chi1|\chi^{2}_{n-1;\,1-\alpha/2}]]}\;;\;\dfrac{[[k|(n-1)]]\,[[s2|S^{2}]]}{[[chi2|\chi^{2}_{n-1;\,\alpha/2}]]}\;\right]`,
    say: "La quantité $(n-1)S^2/\\sigma^2$ suit une loi du $\\chi^2$. On l'encadre entre deux quantiles puis on **isole $\\sigma^2$** : ce qui **inverse** les bornes (le grand quantile donne la petite borne).",
    vars: {
      k: { n: "degrés de liberté $n-1$", what: "l'effectif moins 1.", r: "multiplie $S^2$ : $(n-1)S^2$ est la somme des carrés des écarts à la moyenne.", e: "Il est aussi le nombre de d.d.l. du $\\chi^2$." },
      s2: { n: "variance empirique", what: "$S^2=S_{n-1}^2$ calculée sur l'échantillon.", r: "le point de départ : notre estimation de $\\sigma^2$.", w: "Ce n'est pas $S$ (l'écart-type) : bien élever au carré." },
      chi1: { n: "grand quantile du $\\chi^2$", what: "$\\chi^2_{n-1;1-\\alpha/2}$ : valeur dépassée avec probabilité $\\alpha/2$ seulement.", r: "au **dénominateur de la borne basse**.", e: "Plus il est grand, plus la borne basse est petite.", u: "se lit dans la table 3 du $\\chi^2$." },
      chi2: { n: "petit quantile du $\\chi^2$", what: "$\\chi^2_{n-1;\\alpha/2}$ : valeur sous laquelle on est avec probabilité $\\alpha/2$.", r: "au **dénominateur de la borne haute**.", e: "Plus il est petit, plus la borne haute est grande.", w: "La table du cours ne donne que les quantiles hauts (0,9 ; 0,95 ; 0,975 ; 0,99)." }
    },
    steps: [
      { on: ['k', 's2'], t: "$(n-1){{s2}}$ concentre l'information : la somme des carrés des écarts." },
      { on: ['chi1', 'chi2'], t: "$\\dfrac{(n-1)S^2}{\\sigma^2}\\sim\\chi^2_{n-1}$ est le pivot. On le place entre {{chi2}} et {{chi1}}, avec probabilité $1-\\alpha$." },
      { on: ['chi1', 'chi2'], t: "En isolant $\\sigma^2$ on **retourne** les inégalités : diviser par le **grand** quantile donne la borne **basse**, par le **petit** quantile la borne **haute**." },
      { on: ['k', 's2', 'chi1', 'chi2'], t: "L'intervalle n'est **pas symétrique** autour de $S^2$ (le $\\chi^2$ est asymétrique). Pour un IC de $\\sigma$, on prend la racine des bornes." }
    ],
    live: { title: "Essaie", vars: [{ k: 'n', label: R`$n$`, min: 3, max: 100, step: 1, val: 10 }, { k: 's', label: R`$S^2$`, min: .5, max: 20, step: .5, val: 4 }, lvl('a', 'niveau', .05)],
      out: (v, c, f) => { const d = v.n - 1, lo = d * v.s / qc(1 - v.a / 2, d), hi = d * v.s / qc(v.a / 2, d); return `$\\sigma^2\\in[\\,${f(lo, 2)}\\;;\\;${f(hi, 2)}\\,]$ (quantiles du $\\chi^2$ approchés) — l'estimation $S^2$ = ${f(v.s, 1)} est plus proche de la borne basse : l'intervalle est asymétrique.`; } }
  });

  /* ---------------- 12. IC proportion ---------------- */
  XF.add('ic-p', {
    title: "IC d'une proportion",
    tex: R`[[ph|\hat p]] \;\pm\; [[z|z_{\alpha/2}]]\sqrt{\dfrac{[[v|\hat p\,(1-\hat p)]]}{[[n|n]]}}`,
    say: "La proportion observée, plus ou moins une marge : l'écart-type d'une proportion est $\\sqrt{p(1-p)/n}$ (on remplace $p$ inconnu par $\\hat p$), multiplié par le coefficient de la loi normale.",
    vars: {
      ph: { n: "proportion observée", what: "la fréquence de « oui » dans l'échantillon (ex. 60 yeux bleus sur 100 ⇒ 0,6).", r: "le **centre** de l'intervalle." },
      z: { n: "quantile normal", what: "$z_{\\alpha/2}$ : 1,645 (90 %), 1,96 (95 %), 2,576 (99 %).", r: "coefficient de sécurité (la loi de $\\hat p$ est approchée par une normale quand $n$ est grand)." },
      v: { n: "variance d'une Bernoulli", what: "$\\hat p(1-\\hat p)$ estime $p(1-p)$.", r: "mesure la dispersion d'un 0/1 ; **maximale (0,25) pour $\\hat p=0{,}5$**.", e: "Une proportion proche de 0 ou 1 donne un intervalle plus étroit.", w: "Valable si $n\\hat p$ et $n(1-\\hat p)$ sont assez grands (≳ 5 ou 10)." },
      n: { n: "taille de l'échantillon", what: "nombre de personnes interrogées.", r: "précision en $1/\\sqrt n$ : sondage 4× plus grand = marge 2× plus petite." }
    },
    steps: [
      { on: ['ph'], t: "Centre : {{ph}}, la proportion observée." },
      { on: ['v', 'n'], t: "$\\sqrt{\\hat p(1-\\hat p)/n}$ est l'**écart-type de $\\hat p$** : combien une proportion de sondage fluctue." },
      { on: ['z'], t: "On le multiplie par {{z}} pour le niveau de confiance voulu." }
    ],
    live: { title: "Un sondage", vars: [{ k: 'n', label: R`$n$`, min: 10, max: 3000, step: 10, val: 100 }, { k: 'p', label: R`$\hat p$`, min: .05, max: .95, step: .01, val: .6 }, lvl('a', 'niveau', .1)],
      out: (v, c, f) => { const z = qn(1 - v.a / 2), m = z * Math.sqrt(v.p * (1 - v.p) / v.n); return `marge = <span class="big">${f(m, 4)}</span> ⇒ IC = [ <b>${f(v.p - m, 3)}</b> ; <b>${f(v.p + m, 3)}</b> ]<br>soit <b>${f(v.p * 100, 0)} % ± ${f(m * 100, 1)} points</b>.`; } }
  });

  /* ---------------- 13. taille d'échantillon ---------------- */
  XF.add('taille-n', {
    title: "la taille d'échantillon nécessaire",
    tex: R`[[n|n]] \;\ge\; \dfrac{[[z|z_{\alpha/2}^{\,2}]]\;[[v|\hat p(1-\hat p)]]}{[[m|m^{2}]]}`,
    say: "On **inverse** la formule de la marge : puisque $m=z\\sqrt{\\hat p(1-\\hat p)/n}$, on en tire $n$ pour une marge d'erreur $m$ imposée.",
    vars: {
      n: { n: "effectif minimal à interroger", what: "le plus petit nombre de personnes qui garantit la marge voulue.", r: "ce qu'on cherche.", w: "Toujours **arrondir à l'entier supérieur**." },
      z: { n: "coefficient au carré", what: "$z_{\\alpha/2}^2$ (3,84 pour 95 %).", r: "plus on veut de confiance, plus $n$ est grand.", e: "Passer de 95 % à 99 % multiplie $n$ par $(2{,}576/1{,}96)^2\\approx1{,}73$." },
      v: { n: "variance d'une proportion", what: "$\\hat p(1-\\hat p)$.", r: "dispersion des réponses.", e: "Au pire (aucune idée de $p$), on prend $\\hat p=0{,}5$ : valeur $0{,}25$ (le **maximum**).", w: "Si on a déjà une estimation (4 %), $n$ est bien plus petit." },
      m: { n: "marge d'erreur voulue", what: "la demi-largeur de l'intervalle ($\\pm m$).", r: "**au carré au dénominateur** : diviser la marge par 2 multiplie $n$ par 4.", w: "Largeur $L=2m$ : $n=\\frac{4z^2\\hat p(1-\\hat p)}{L^2}$ (forme du cours)." }
    },
    steps: [
      { on: ['m', 'z', 'v', 'n'], t: "Point de départ : marge $m=z\\sqrt{\\hat p(1-\\hat p)/n}$." },
      { on: ['m', 'z', 'v'], t: "On élève au carré : $m^2=z^2\\hat p(1-\\hat p)/n$, puis on isole {{n}}." },
      { on: ['m'], t: "{{m}} est au dénominateur : **demander plus de précision coûte très cher** (en $1/m^2$)." }
    ],
    live: { title: "Combien interroger ?", vars: [{ k: 'm', label: R`marge $m$`, min: .005, max: .1, step: .005, val: .02, fmt: x => (x * 100).toFixed(1).replace('.', ',') + ' pt' }, lvl('a', 'niveau', .05), { k: 'p', label: R`$\hat p$ (0,5 = pire cas)`, min: .05, max: .95, step: .05, val: .5 }],
      out: (v, c, f) => { const z = qn(1 - v.a / 2); const n = z * z * v.p * (1 - v.p) / (v.m * v.m); return `{{n}} ≥ ${f(z * z, 2)} × ${f(v.p * (1 - v.p), 3)} / ${f(v.m * v.m, 5)} = <span class="big"><b class="${c('n')}">${Math.ceil(n)}</b></span> personnes.`; } }
  });

  /* ---------------- 14. statistique de test (moyenne) ---------------- */
  XF.add('stat-t', {
    title: "statistique de test pour une moyenne",
    tex: R`[[T|T]] \;=\; \sqrt{[[n|n]]}\;\dfrac{[[xb|\bar X]]-[[m0|\mu_0]]}{[[s|S]]}`,
    say: "On mesure l'**écart entre la moyenne observée et la valeur testée**, exprimé en unités d'« écart-type de la moyenne » ($S/\\sqrt n$). Plus $|T|$ est grand, plus l'écart est surprenant si $H_0$ est vraie.",
    vars: {
      T: { n: "statistique de test", what: "un nombre calculé sur les données, **sans unité**.", r: "on le compare au seuil de la région de rejet.", e: "$|T|$ grand ⇒ données peu plausibles sous $H_0$ ⇒ on rejette." },
      n: { n: "taille de l'échantillon", what: "nombre d'observations.", r: "$\\sqrt n$ **amplifie** l'écart : un même écart devient plus significatif avec plus de données." },
      xb: { n: "moyenne observée", what: "$\\bar X$, la moyenne de l'échantillon.", r: "ce que les données disent." },
      m0: { n: "valeur testée sous $H_0$", what: "$\\mu_0$ : la valeur de la moyenne dans l'hypothèse nulle ($H_0:\\mu=\\mu_0$).", r: "ce que l'on suppose vrai « pour voir ».", w: "C'est une donnée de l'énoncé, pas un estimé." },
      s: { n: "écart-type empirique", what: "$S$ (avec diviseur $n-1$).", r: "mesure le bruit des données : un grand $S$ rend l'écart moins « remarquable »." }
    },
    steps: [
      { on: ['xb', 'm0'], t: "{{xb}} $-$ {{m0}} : l'**écart brut** entre ce qu'on observe et ce qu'on testait." },
      { on: ['s', 'n'], t: "On le **normalise** : $S/\\sqrt n$ est la taille « normale » des fluctuations d'une moyenne. On divise par {{s}} et on multiplie par $\\sqrt n$ (même chose que diviser par $S/\\sqrt n$)." },
      { on: ['T'], t: "{{T}} dit donc : « mon écart vaut $T$ fois l'erreur typique ». Sous $H_0$, $T\\sim T_{n-1}$ (Student) si les données sont gaussiennes." }
    ],
    live: { title: "Tester une moyenne (bilatéral)", vars: [{ k: 'n', label: R`$n$`, min: 3, max: 100, step: 1, val: 7 }, { k: 'x', label: R`$\bar X$ (avec $\mu_0=120$)`, min: 110, max: 135, step: .5, val: 122 }, { k: 's', label: R`$S$`, min: 1, max: 15, step: .5, val: 7.5 }, lvl('a', 'α', .01)],
      out: (v, c, f) => { const T = Math.sqrt(v.n) * (v.x - 120) / v.s, t = qt(1 - v.a / 2, v.n - 1), rej = Math.abs(T) > t; return `{{T}} = √${v.n} × (${f(v.x, 1)} − 120) / ${f(v.s, 1)} = <span class="big"><b class="${c('T')}">${f(T, 2)}</b></span><br>seuil $t_{n-1;1-\\alpha/2}\\approx$ <b>${f(t, 3)}</b> ⇒ ${rej ? '<b style="color:var(--red)">|T| dépasse : on rejette $H_0$</b>' : '<b style="color:var(--green)">|T| ne dépasse pas : on ne rejette pas $H_0$</b>'}`; } }
  });

  /* ---------------- 15. statistique de test (proportion) ---------------- */
  XF.add('stat-prop', {
    title: "statistique de test pour une proportion",
    tex: R`[[T|T]] \;=\; \sqrt{[[n|n]]}\;\dfrac{[[ph|\hat p]]-[[p0|p_0]]}{\sqrt{[[v|\hat p(1-\hat p)]]}}`,
    say: "Même idée que pour la moyenne : l'écart entre la proportion observée et celle testée, divisé par l'écart-type d'une proportion. Sous $H_0$ et pour $n$ grand, $T\\approx\\mathcal N(0,1)$.",
    vars: {
      T: { n: "statistique de test", what: "écart normalisé, sans unité.", r: "à comparer au quantile $z$ de la normale." },
      n: { n: "taille de l'échantillon", what: "nombre de personnes.", r: "amplifie l'écart via $\\sqrt n$." },
      ph: { n: "proportion observée", what: "$\\hat p$.", r: "ce que montrent les données." },
      p0: { n: "proportion testée", what: "$p_0$ : la valeur dans $H_0:p=p_0$ (ex. 0,5).", r: "la référence." },
      v: { n: "variance estimée", what: "$\\hat p(1-\\hat p)$ (le cours) ; on trouve aussi $p_0(1-p_0)$ car, sous $H_0$, $p=p_0$.", r: "mesure le bruit d'un 0/1.", w: "Les deux versions donnent des résultats très proches pour $n$ grand." }
    },
    steps: [{ on: ['ph', 'p0'], t: "{{ph}} $-$ {{p0}} : l'écart entre la proportion observée et celle de l'hypothèse nulle." }, { on: ['v', 'n'], t: "On divise par l'erreur typique $\\sqrt{\\hat p(1-\\hat p)/n}$ (d'où le $\\sqrt n$ au numérateur)." }, { on: ['T'], t: "{{T}} ≈ normale centrée réduite sous $H_0$ : on compare à $\\pm1{,}96$ (5 %) ou $\\pm2{,}575$ (1 %)." }],
    live: { title: "Exemple du cours : n = 343, p̂ = 0,45, p₀ = 0,5", vars: [{ k: 'n', label: R`$n$`, min: 20, max: 2000, step: 1, val: 343 }, { k: 'p', label: R`$\hat p$`, min: .3, max: .7, step: .005, val: .45 }, lvl('a', 'α', .01)],
      out: (v, c, f) => { const T = Math.sqrt(v.n) * (v.p - .5) / Math.sqrt(v.p * (1 - v.p)), z = qn(1 - v.a / 2), pv = 2 * (1 - Phi(Math.abs(T))); return `{{T}} = <span class="big"><b class="${c('T')}">${f(T, 2)}</b></span> · seuil ±${f(z, 3)} · p-value ≈ ${f(pv, 3)}<br>${Math.abs(T) > z ? '<b style="color:var(--red)">On rejette $H_0$.</b>' : '<b style="color:var(--green)">On ne peut pas rejeter $H_0$.</b>'}`; } }
  });

  /* ---------------- 16. p-value ---------------- */
  XF.add('pvalue', {
    title: "la p-value (test bilatéral)",
    tex: R`[[pv|p\text{-value}]] \;=\; [[two|2]]\;\times\;[[tail|P_{H_0}\!\big(\,T>|t_{obs}|\,\big)]]`,
    say: "La p-value répond à : « **si $H_0$ était vraie**, quelle chance aurais-je d'obtenir un résultat **au moins aussi extrême** que celui que j'ai obtenu ? »",
    vars: {
      pv: { n: "p-value", what: "une probabilité entre 0 et 1.", r: "mesure à quel point les données **contredisent** $H_0$ : petite = très surprenant.", e: "On rejette $H_0$ si p-value $<\\alpha$. C'est aussi le **plus petit $\\alpha$** qui ferait rejeter $H_0$.", w: "Ce n'est **pas** la probabilité que $H_0$ soit vraie." },
      two: { n: "facteur 2", what: "les deux queues de la loi.", r: "test **bilatéral** : un résultat extrême peut être trop grand **ou** trop petit.", w: "Test unilatéral : pas de facteur 2." },
      tail: { n: "probabilité de queue", what: "l'aire de la courbe de $T$ (sous $H_0$) au-delà de la valeur observée $|t_{obs}|$.", r: "la chance d'un résultat plus extrême.", e: "Plus $|t_{obs}|$ est grand, plus l'aire est petite." }
    },
    steps: [{ on: ['tail'], t: "On trace la loi de $T$ **sous $H_0$** et on mesure l'aire au-delà de {{tail}} : la probabilité d'un résultat plus extrême." }, { on: ['two'], t: "Bilatéral : on compte aussi l'autre queue (par symétrie) ⇒ {{two}} ×." }, { on: ['pv'], t: "{{pv}} petite ⇒ le résultat serait très improbable sous $H_0$ ⇒ on **rejette $H_0$**. Exemple : $t_{obs}=1{,}86$ ⇒ p ≈ 0,063 (rejet à 10 % mais pas à 5 %)." }],
    live: { title: "De t_obs à la p-value", vars: [{ k: 't', label: R`$t_{obs}$`, min: 0, max: 4, step: .05, val: 1.86 }, lvl('a', 'α', .05)],
      out: (v, c, f) => { const p = 2 * (1 - Phi(v.t)); return `{{pv}} = 2 × ${f(1 - Phi(v.t), 4)} = <span class="big"><b class="${c('pv')}">${f(p, 4)}</b></span> ${p < v.a ? '<b style="color:var(--red)">< α : on rejette $H_0$</b>' : '<b style="color:var(--green)">> α : on ne rejette pas $H_0$</b>'} (loi normale).`; } }
  });

  /* ---------------- 17. Shapiro-Wilk ---------------- */
  XF.add('shapiro', {
    title: "la statistique de Shapiro–Wilk",
    tex: R`[[W|W]] \;=\; \dfrac{\Big(\sum_{i=1}^{n}\,[[a|a_i]]\;[[x|X_{(i)}]]\Big)^{2}}{[[den|\sum_{i=1}^{n}(X_i-\bar X)^2]]}`,
    say: "On compare la **dispersion des données triées pondérée par les coefficients d'une loi normale** à la dispersion totale. Si les données sont gaussiennes, les deux sont presque égales : $W\\approx1$.",
    vars: {
      W: { n: "statistique de Shapiro–Wilk", what: "un nombre entre 0 et 1.", r: "mesure la **ressemblance** avec une loi normale.", e: "Proche de 1 ⇒ plausible gaussien. Petit ⇒ on s'écarte de la normalité.", w: "On passe ensuite par une p-value : p $>0{,}05$ ⇒ on ne rejette pas la normalité." },
      a: { n: "coefficients de Shapiro–Wilk", what: "des poids $a_i$ lus dans une table, fixés par $n$ (et qui vérifient $\\sum a_i^2=1$).", r: "ils viennent des quantiles d'une loi normale : ils antisymétrisent (−, −, …, +, +).", u: "ex. $n=10$ : $(-0{,}5483,\\dots,+0{,}5483)$." },
      x: { n: "statistique d'ordre", what: "$X_{(i)}$ : la $i$-ème plus petite valeur (données **rangées par ordre croissant**).", r: "on compare la forme de la distribution triée à celle d'une normale.", w: "Les parenthèses autour de $i$ signifient « rang » ; ne pas confondre avec $X_i$ (ordre d'origine)." },
      den: { n: "somme des carrés des écarts", what: "$\\sum(X_i-\\bar X)^2$ : la dispersion totale des données.", r: "sert de **référence** : $W$ est un rapport entre « dispersion expliquée par une forme normale » et dispersion totale." }
    },
    steps: [{ on: ['x'], t: "On commence par **trier** les données : {{x}} est la plus petite, $X_{(n)}$ la plus grande." }, { on: ['a', 'x'], t: "On forme une combinaison $\\sum a_iX_{(i)}$ : les coefficients {{a}} comparent les grandes valeurs aux petites (comme une pente de Q-Q plot)." }, { on: ['den', 'W'], t: "On élève au carré et on divise par la dispersion totale {{den}} : {{W}} est proche de 1 si les points du Q-Q plot sont alignés." }],
    live: { title: "Exemple du cours (n = 10)", vars: [{ k: 'num', label: R`$\sum a_iX_{(i)}$`, min: 3, max: 5, step: .01, val: 4.68 }],
      out: (v, c, f) => `{{W}} = ${f(v.num, 2)}² / 22,5 = <span class="big"><b class="${c('W')}">${f(v.num * v.num / 22.5, 3)}</b></span> ${v.num * v.num / 22.5 > .9 ? '(très proche de 1)' : ''}` }
  });

  /* ======================== GLOSSAIRE ======================== */
  /* ============ chapitre 6b : la statistique F de l'ANOVA ============ */
  XF.add('anova-f', {
    title: "la statistique F de l'ANOVA",
    tex: R`[[F|F]]\;=\;\dfrac{[[mi|MS_{\text{inter}}]]}{[[ma|MS_{\text{intra}}]]}\;=\;\dfrac{[[si|SS_{\text{inter}}]]\,/\,[[d1|(k-1)]]}{[[sa|SS_{\text{intra}}]]\,/\,[[d2|(N-k)]]}`,
    say: "$F$ compare la variabilité **entre** les groupes (les moyennes sont-elles éloignées les unes des autres ?) à la variabilité **dans** les groupes (le bruit habituel autour de la moyenne de chaque groupe). Si les groupes ne diffèrent pas, les deux sont du même ordre et $F\\approx1$.",
    vars: {
      F: { n: "statistique de Fisher", what: "le rapport des deux carrés moyens.", r: "grand ⇒ les moyennes de groupes sont plus dispersées que le hasard ne l'explique.", e: "Sous $H_0$ : loi de Fisher $F_{k-1,N-k}$ ; on rejette $H_0$ si $F>F_{\\text{crit}}$." },
      mi: { n: "carré moyen inter-groupes", what: "$MS_{\\text{inter}}=SS_{\\text{inter}}/(k-1)$ : la dispersion des moyennes de groupes, par degré de liberté.", r: "le « signal ».", e: "Moyennes toutes égales ⇒ proche de $MS_{\\text{intra}}$." },
      ma: { n: "carré moyen intra-groupes", what: "$MS_{\\text{intra}}=SS_{\\text{intra}}/(N-k)$ : la variance moyenne à l'intérieur des groupes.", r: "le « bruit » (estimation de $\\sigma^2$).", w: "Il ne dépend pas de l'écart entre les groupes." },
      si: { n: "somme des carrés inter", what: "$\\sum_in_i(\\bar x_i-\\bar x)^2$.", r: "mesure l'écart des moyennes de groupes à la moyenne générale.", e: "Grandit quand une moyenne s'éloigne des autres." },
      sa: { n: "somme des carrés intra", what: "$\\sum_i\\sum_j(x_{ij}-\\bar x_i)^2$.", r: "mesure la dispersion autour de la moyenne de **chaque** groupe.", w: "Avec $SS_{\\text{tot}}=SS_{\\text{inter}}+SS_{\\text{intra}}$, on peut obtenir l'une par différence." },
      d1: { n: "degrés de liberté inter", what: "$k-1$ : nombre de groupes moins un.", r: "il y a $k$ moyennes mais la moyenne générale en fixe une." },
      d2: { n: "degrés de liberté intra", what: "$N-k$ : nombre d'observations moins nombre de groupes.", r: "on a estimé $k$ moyennes de groupe avec $N$ données." }
    },
    steps: [
      { on: ['si', 'd1'], t: "On mesure l'écart des moyennes de groupes à la moyenne générale : {{si}}, divisé par {{d1}} pour avoir un **carré moyen** {{mi}}." },
      { on: ['sa', 'd2'], t: "On mesure la dispersion à l'intérieur des groupes : {{sa}}, divisé par {{d2}} : c'est {{ma}}, l'estimation du bruit." },
      { on: ['F', 'mi', 'ma'], t: "Le rapport {{F}} $=$ {{mi}}$/${{ma}} vaut environ 1 si les groupes ne diffèrent pas, et devient grand sinon." },
      { on: ['F'], t: "On compare {{F}} à la valeur critique $F_{0{,}95}(k-1,N-k)$ de la table : au-dessus, on rejette $H_0$ (« toutes les moyennes sont égales »)." }
    ],
    live: { title: "3 groupes de 5 observations (comme le DST blanc) : déplace les moyennes", vars: [
      { k: 'mA', label: R`moyenne $\bar x_A$`, min: 60, max: 90, step: 1, val: 70 }, { k: 'mB', label: R`moyenne $\bar x_B$`, min: 60, max: 90, step: 1, val: 80 }, { k: 'mC', label: R`moyenne $\bar x_C$`, min: 60, max: 90, step: 1, val: 72 },
      { k: 'ssa', label: R`$SS_{\text{intra}}$ (bruit)`, min: 20, max: 400, step: 2, val: 114 }],
      out: (v, c, f) => { const gm = (v.mA + v.mB + v.mC) / 3, ssi = 5 * ((v.mA - gm) ** 2 + (v.mB - gm) ** 2 + (v.mC - gm) ** 2), mi = ssi / 2, ma = v.ssa / 12, F = mi / ma, crit = 3.89;
        return `{{si}} = ${f(ssi, 1)} · {{mi}} = ${f(mi, 1)} · {{ma}} = ${f(ma, 2)} · {{F}} = <span class="big"><b class="${c('F')}">${f(F, 2)}</b></span> contre $F_{0{,}95}(2,12)=3{,}89$<br>${F > crit ? "$F>3{,}89$ : on <b>rejette</b> $H_0$ (différence significative)." : "$F\\le3{,}89$ : on <b>ne rejette pas</b> $H_0$ (écarts compatibles avec le hasard)."}`; } }
  });

  GLOSS.init({
    all: {
      'n': { t: 'n', n: "taille de l'échantillon", r: "nombre d'observations. Plus il est grand, plus les estimations sont précises (erreur en $1/\\sqrt n$)." },
      'i': { t: 'i', n: 'indice', r: "simple **compteur** : $i=1,2,\\dots,n$ désigne la $i$-ème observation." },
      '_i': { t: 'i', n: 'indice', r: "numéro de l'observation (de 1 à $n$)." },
      '_n': { t: 'n', n: "indice « taille n »", r: "rappelle que la quantité est calculée sur un échantillon de taille $n$." },
      'k': { t: 'k', n: 'ordre / exposant', r: "dans $m_k$, $X^k$ : la puissance (1, 2, 3…)." },
      'μ': { t: R`\mu`, n: 'moyenne de la population', r: "**paramètre inconnu** (une constante) qu'on cherche à estimer." },
      'σ': { t: R`\sigma`, n: 'écart-type de la population', r: "dispersion des données individuelles, dans la même unité que les données." },
      'σ|2': { t: R`\sigma^2`, n: 'variance de la population', r: "carré de l'écart-type ; mesure la dispersion." },
      'θ': { t: R`\theta`, n: 'paramètre à estimer (générique)', r: "représente $\\mu$, $\\sigma^2$, $p$, $\\lambda$… selon le problème." },
      'θ̂': { t: R`\hat\theta`, n: 'estimateur de θ', r: "le chapeau signale qu'on **estime** la quantité à partir des données." },
      'θ̂|n': { t: R`\hat\theta_n`, n: 'estimateur de θ calculé sur n observations', r: "le chapeau = estimé ; l'indice $n$ = taille de l'échantillon utilisé." },
      'λ': { t: R`\lambda`, n: 'paramètre de la loi exponentielle', r: "taux : $E(X)=1/\\lambda$. Grand $\\lambda$ ⇒ durées courtes." },
      'λ̂': { t: R`\hat\lambda`, n: 'estimateur de λ', r: "$\\hat\\lambda=1/\\bar X$." },
      'X': { t: 'X', n: 'variable aléatoire', r: "valeur mesurée **avant** le tirage : un nombre au hasard, de loi donnée." },
      'X|i': { t: 'X_i', n: 'i-ème observation', r: "la valeur obtenue pour l'individu $i$ ($i=1,\\dots,n$) ; les $X_i$ sont i.i.d." },
      'X|1': { t: 'X_1', n: 'première observation', r: "la valeur de l'individu n°1." },
      'X|2': { t: 'X_2', n: 'deuxième observation', r: "la valeur de l'individu n°2." },
      'X|3': { t: 'X_3', n: 'troisième observation', r: "la valeur de l'individu n°3." },
      'X|n': { t: 'X_n', n: 'dernière observation / échantillon', r: "selon le contexte : la $n$-ième valeur, ou l'échantillon entier $(X_1,\\dots,X_n)$." },
      'X̄': { t: R`\bar X`, n: 'moyenne empirique', r: "moyenne de l'échantillon ; estimateur de $\\mu$. Le **trait** au-dessus signifie « moyenne »." },
      'X̄|n': { t: R`\bar X_n`, n: 'moyenne empirique de n observations', r: "$\\bar X_n=\\frac1n\\sum X_i$ ; estimateur sans biais de $\\mu$, de variance $\\sigma^2/n$." },
      'x': { t: 'x', n: 'une valeur observée', r: "un nombre réel (réalisation) — par opposition à $X$ qui est aléatoire." },
      'x̄': { t: R`\bar x`, n: 'moyenne observée', r: "le nombre obtenu en calculant la moyenne sur l'échantillon réel (ex. 1,70 m)." },
      'p': { t: 'p', n: 'proportion de la population', r: "probabilité de succès / fraction d'individus ayant le caractère ; **inconnue**, entre 0 et 1." },
      'p̂': { t: R`\hat p`, n: 'proportion observée', r: "fréquence dans l'échantillon ; estimateur de $p$." },
      'p̂|n': { t: R`\hat p_n`, n: 'proportion observée sur n individus', r: "estimateur de $p$ (identique par moments et par EMV : $\\bar X_n$)." },
      'P': { t: 'P', n: 'probabilité', r: "$P(A)$ = chance que l'événement $A$ se produise (entre 0 et 1)." },
      'E': { t: R`\mathbb E`, n: 'espérance', r: "la moyenne « théorique » d'une variable aléatoire (valeur moyenne sur un très grand nombre de tirages)." },
      'Var': { t: R`\mathrm{Var}`, n: 'variance', r: "$\\mathrm{Var}(X)=E[(X-EX)^2]$ : dispersion autour de la moyenne." },
      'S': { t: 'S', n: 'écart-type empirique', r: "calculé sur l'échantillon ; l'indice $n$ ou $n-1$ dit par quoi on divise." },
      'S|2': { t: 'S^2', n: 'variance empirique', r: "estimateur de $\\sigma^2$." },
      'S|n': { t: 'S_n', n: 'écart-type empirique (diviseur n)', r: "version biaisée." },
      'S|n-1': { t: 'S_{n-1}', n: 'écart-type empirique (diviseur n−1)', r: "version **sans biais** pour la variance, utilisée dans Student et χ²." },
      'α': { t: R`\alpha`, n: 'niveau de risque', r: "probabilité d'erreur acceptée (ex. 5 %). Le niveau de confiance vaut $1-\\alpha$." },
      'β': { t: R`\beta`, n: 'risque de 2<sup>e</sup> espèce', r: "probabilité de ne pas rejeter $H_0$ alors qu'elle est fausse ; $1-\\beta$ = puissance." },
      'z': { t: 'z', n: 'quantile de la loi normale', r: "seuil lu dans la table de $\\mathcal N(0,1)$." },
      'z|α/2': { t: R`z_{\alpha/2}`, n: 'quantile normal d\'ordre 1−α/2', r: "laisse $\\alpha/2$ de probabilité à droite. 1,96 pour 95 %." },
      't': { t: 't', n: 'quantile de Student', r: "seuil lu dans la table de Student ($n-1$ d.d.l.)." },
      'T': { t: 'T', n: 'variable (statistique) calculée à partir des données', r: "selon le chapitre : estimateur, ou statistique de test, ou variable de Student." },
      'χ': { t: R`\chi`, n: 'khi (loi du χ²)', r: "$\\chi^2_n$ = somme de $n$ carrés de normales indépendantes." },
      'ν': { t: R`\nu`, n: 'degrés de liberté', r: "paramètre de forme des lois de Student et du $\\chi^2$." },
      'Φ': { t: R`\Phi`, n: 'fonction de répartition de $\\mathcal N(0,1)$', r: "$\\Phi(z)=P(Z\\le z)$ : se lit dans la table 1." },
      'ln': { t: R`\ln`, n: 'logarithme népérien', r: "$\\ln(ab)=\\ln a+\\ln b$ : transforme les produits en sommes." },
      'exp': { t: R`\exp`, n: 'exponentielle', r: "$\\exp(x)=e^x$." },
      'max': { t: R`\max`, n: 'maximum', r: "la plus grande valeur." },
      'arg': { t: R`\arg`, n: 'argument', r: "$\\arg\\max_\\theta f$ = la valeur de $\\theta$ où $f$ est maximale." },
      '∑': { t: R`\sum`, n: 'somme', r: "$\\sum_{i=1}^{n}a_i=a_1+\\dots+a_n$ : le compteur $i$ va de 1 à $n$." },
      'Σ': { t: R`\sum`, n: 'somme', r: "additionne tous les termes." },
      '∏': { t: R`\prod`, n: 'produit', r: "$\\prod_{i=1}^{n}a_i=a_1\\times\\dots\\times a_n$." },
      '±': { t: R`\pm`, n: 'plus ou moins', r: "donne **deux** valeurs : centre − marge et centre + marge (bornes de l'intervalle)." },
      '⇒': { t: R`\Rightarrow`, n: 'implique', r: "« donc » : ce qui précède entraîne ce qui suit." },
      '⟹': { t: R`\Longrightarrow`, n: 'implique', r: "« donc »." },
      '⟺': { t: R`\iff`, n: 'équivaut à', r: "les deux côtés expriment exactement la même chose." },
      '∼': { t: R`\sim`, n: 'suit la loi', r: "$X\\sim\\mathcal N(0,1)$ : $X$ a la loi normale centrée réduite." },
      '≈': { t: R`\approx`, n: 'à peu près égal', r: "égalité approchée." },
      '∈': { t: R`\in`, n: 'appartient à', r: "$x\\in[a,b]$ : $x$ est dans l'intervalle." },
      '→': { t: R`\to`, n: 'tend vers', r: "$n\\to\\infty$ : quand $n$ devient très grand." },
      '∞': { t: R`\infty`, n: 'infini', r: "$n\\to\\infty$ : un échantillon de taille illimitée." },
      '≥': { t: R`\ge`, n: 'supérieur ou égal', r: "inégalité large." },
      '≤': { t: R`\le`, n: 'inférieur ou égal', r: "inégalité large." },
      'H': { t: 'H', n: 'hypothèse', r: "$H_0$ = hypothèse nulle (à tester), $H_1$ = alternative." },
      'H|0': { t: 'H_0', n: 'hypothèse nulle', r: "l'hypothèse « par défaut » (égalité, ex. $\\mu=\\mu_0$) qu'on teste." },
      'H|1': { t: 'H_1', n: 'hypothèse alternative', r: "ce qu'on veut établir (≠, <, >)." }
    },
    ch: {
      '1': {
        'T': { t: 'T', n: 'un estimateur', r: "une formule appliquée aux données pour deviner $\\theta$ ; c'est une variable aléatoire." },
        'b': { t: 'b', n: 'biais', r: "$b(T)=E(T)-\\theta$ : l'écart moyen entre l'estimateur et la vraie valeur." },
        'R': { t: 'R', n: 'EQM (risque quadratique)', r: "$E[(T-\\theta)^2]=\\mathrm{Var}(T)+b(T)^2$ : note de qualité (petit = bon)." },
        'T|1': { t: 'T_1', n: 'premier estimateur testé', r: "le cours en essaie plusieurs : $T_1=X_1$, $T_2=2X_2+1$, $T_3=\\bar X_n$…" },
        'T|2': { t: 'T_2', n: 'deuxième estimateur testé', r: "ex. $T_2=2X_2+1$ (biaisé)." },
        'T|3': { t: 'T_3', n: 'troisième estimateur testé', r: "ex. $T_3=\\bar X_n$." },
        'T|4': { t: 'T_4', n: 'quatrième estimateur testé', r: "ex. $\\frac{X_2+X_3}2$ ou variance empirique." },
        'T|5': { t: 'T_5', n: 'cinquième estimateur testé', r: "ex. $\\max X_i$." },
        'T|6': { t: 'T_6', n: 'sixième estimateur testé', r: "ex. $\\bar X_n^2$." }
      },
      '2': {
        'm': { t: 'm', n: 'moment', r: "$m_k=E(X^k)$ (théorique) ; $m'_k$ = version empirique." },
        'm|k': { t: 'm_k', n: 'moment théorique d\'ordre k', r: "$E(X^k)$ : dépend des paramètres de la loi." },
        'm′|k': { t: "m'_k", n: 'moment empirique d\'ordre k', r: "$\\frac1n\\sum X_i^k$ : calculé sur les données." },
        'α': { t: R`\alpha`, n: 'paramètre de forme (loi Gamma)', r: "avec $\\beta$ : $E(X)=\\alpha\\beta$, $E(X^2)=\\alpha(\\alpha+1)\\beta^2$." },
        'β': { t: R`\beta`, n: "paramètre d'échelle (loi Gamma)", r: "multiplie l'échelle de la loi." }
      },
      '3': {
        'L': { t: 'L', n: 'vraisemblance', r: "$L_\\theta=\\prod f_\\theta(X_i)$ : plausibilité de l'échantillon pour un $\\theta$ donné." },
        'ℓ': { t: R`\ell`, n: 'log-vraisemblance', r: "$\\ln L$ : même maximum, calculs plus simples." },
        'f': { t: 'f', n: 'densité de probabilité', r: "$f_\\theta(x)$ : courbe de la loi ; plus elle est haute en $x$, plus $x$ est plausible." },
        'p': { t: 'p', n: 'paramètre de la loi de Bernoulli', r: "probabilité que $X_i=1$." },
        'σ|2': { t: R`\sigma^2`, n: 'paramètre variance de la normale', r: "on dérive $\\ell$ par rapport à $\\sigma^2$ (considéré comme une seule variable)." }
      },
      '4': {
        'α': { t: R`\alpha`, n: 'risque', r: "le niveau de confiance est $1-\\alpha$ ; $\\alpha/2$ est coupé dans chaque queue." },
        'L': { t: 'L', n: 'borne de l\'intervalle', r: "$L^-$ (borne basse) et $L^+$ (borne haute) sont des fonctions de l'échantillon." },
        'q': { t: 'q', n: 'quantile', r: "$q_1,q_2$ : bornes du pivot lues dans la table." },
        'Π': { t: R`\Pi`, n: 'fonction pivot', r: "variable dont la loi ne dépend pas du paramètre inconnu." },
        'ε': { t: R`\varepsilon`, n: 'demi-largeur (marge)', r: "on cherche l'intervalle $[\\bar X-\\varepsilon;\\bar X+\\varepsilon]$." },
        'm': { t: 'm', n: "marge d'erreur", r: "la demi-largeur de l'intervalle." }
      },
      '6b': {
        'F': { t: 'F', n: 'statistique de Fisher', r: "rapport variabilité entre groupes / dans les groupes ; comparée à $F_{\\text{crit}}$." },
        'k': { t: 'k', n: 'nombre de groupes', r: "dans l'ANOVA : $k$ modalités du facteur ; $\\mathrm{df}_{\\text{inter}}=k-1$." },
        'N': { t: 'N', n: "nombre total d'observations", r: "$N=\\sum n_i$ ; $\\mathrm{df}_{\\text{intra}}=N-k$." },
        'E': { t: 'E', n: "marge d'erreur", r: "demi-largeur de l'intervalle de confiance." },
        'M': { t: 'M', n: 'individus marqués', r: "capture-recapture : nombre d'individus marqués au départ ; $N\\approx M/\\hat p$." }
      },
      '5': {
        'T': { t: 'T', n: 'statistique de test', r: "nombre calculé sur les données et comparé à la région de rejet." },
        'μ|0': { t: R`\mu_0`, n: 'valeur testée', r: "valeur de $\\mu$ dans $H_0$." },
        'p|0': { t: 'p_0', n: 'proportion testée', r: "valeur de $p$ dans $H_0$." },
        'z': { t: 'z', n: 'seuil critique', r: "valeur qui délimite la région de rejet (lu dans la table)." },
        'W': { t: 'W', n: 'statistique de Shapiro–Wilk', r: "proche de 1 ⇒ proche d'une normale." },
        'a|i': { t: 'a_i', n: 'coefficient de Shapiro–Wilk', r: "poids tabulé, $\\sum a_i^2=1$." },
        'X|(i)': { t: 'X_{(i)}', n: 'i-ème plus petite valeur', r: "statistique d'ordre : données triées." },
        'RR': { t: 'RR', n: 'région de rejet', r: "ensemble des valeurs de $T$ pour lesquelles on rejette $H_0$." },
        'p-value': { t: R`p\text{-value}`, n: 'p-value', r: "probabilité, sous $H_0$, d'un résultat au moins aussi extrême." }
      }
    }
  });
})();
