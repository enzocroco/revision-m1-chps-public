/* Formules décortiquées + glossaire — CHPS0706 (éléments finis P1) */
(function () {
  const R = String.raw;

  XF.add('qualite', {
    title: "la qualité d'un triangle",
    tex: R`[[Q|Q_T]] \;=\; [[c|\dfrac{\sqrt3}{6}]]\;\dfrac{[[h|h_T]]}{[[r|r_T]]}`,
    say: "On compare la **plus grande arête** du triangle au **rayon du cercle inscrit**. La constante $\\frac{\\sqrt3}{6}$ est choisie pour que le triangle équilatéral vaille exactement 1. Plus $Q_T$ est grand, plus le triangle est **aplati**.",
    vars: {
      Q: { n: "qualité du triangle", what: "un nombre $\\ge1$, sans unité.", r: "note de **forme** : 1 = parfait (équilatéral), grand = mauvais (aplati).", e: "Ne dépend que de la forme : agrandir le triangle ne change pas $Q_T$.", w: "Pour un maillage : $Q=\\max_T Q_T$ (le pire triangle décide)." },
      c: { n: "constante de normalisation", what: "$\\frac{\\sqrt3}{6}\\approx0{,}289$.", r: "calée pour que $Q=1$ dans le cas équilatéral (où $h_T/r_T=2\\sqrt3$).", w: "Elle ne change rien à la comparaison entre triangles, seulement à l'échelle de la note." },
      h: { n: "pas du triangle", what: "$h_T=\\max(L_1,L_2,L_3)$ : la longueur de la **plus grande arête**.", r: "mesure la « grandeur » du triangle.", e: "Si une arête s'allonge, $h_T$ augmente donc $Q_T$ aussi (à $r_T$ fixé)." },
      r: { n: "rayon du cercle inscrit", what: "le rayon du plus grand cercle qui tient dans le triangle, tangent aux trois côtés : $r_T=\\mathrm{mes}(T)/d_T$.", r: "mesure la « épaisseur » du triangle.", e: "Un triangle très plat a un cercle inscrit minuscule ⇒ $r_T\\to0$ ⇒ $Q_T\\to\\infty$." }
    },
    steps: [
      { on: ['h'], t: "{{h}} : la plus grande arête, c'est la « longueur » du triangle." },
      { on: ['r'], t: "{{r}} : le rayon du cercle inscrit, c'est son « épaisseur ». Un triangle plat n'a presque aucune épaisseur." },
      { on: ['h', 'r'], t: "Le rapport $h_T/r_T$ compare **longueur et épaisseur** : petit pour un triangle « rond », immense pour un triangle plat." },
      { on: ['c', 'Q'], t: "{{c}} ajuste la note pour que l'équilatéral ($h_T/r_T=2\\sqrt3$) donne exactement {{Q}} $=1$." }
    ],
    live: { title: "Triangle isocèle de base 1 : joue avec la hauteur", vars: [{ k: 'hh', label: 'hauteur', min: .1, max: 2, step: .02, val: .87 }],
      out: (v, c, f) => { const H = v.hh, L2 = Math.sqrt(.25 + H * H), ht = Math.max(1, L2), area = H / 2, d = (1 + 2 * L2) / 2, r = area / d, Q = Math.sqrt(3) / 6 * ht / r; return `$h_T$ = ${f(ht, 3)} · $r_T$ = ${f(r, 3)} ⇒ {{Q}} = <span class="big"><b class="${c('Q')}">${f(Q, 3)}</b></span> ${Q < 1.05 ? '— quasi équilatéral : parfait.' : Q < 2 ? '— correct.' : '— triangle aplati : mauvaise qualité.'}`; } }
  });

  XF.add('aire', {
    title: "l'aire d'un triangle",
    tex: R`\mathrm{mes}(T) \;=\; [[h|\tfrac12]]\,\Big|\,[[a|(x_2-x_1)]]\,[[b|(y_3-y_1)]]\;-\;[[c|(y_2-y_1)]]\,[[d|(x_3-x_1)]]\,\Big|`,
    say: "C'est la **moitié du déterminant** des deux vecteurs $\\overrightarrow{S_1S_2}$ et $\\overrightarrow{S_1S_3}$ : l'aire du parallélogramme qu'ils forment, divisée par 2.",
    vars: {
      h: { n: "un demi", what: "un triangle est la moitié d'un parallélogramme.", r: "convertit l'aire du parallélogramme en aire du triangle." },
      a: { n: "écart en x de $S_1$ vers $S_2$", what: "$x_2-x_1$ : composante horizontale du vecteur $\\overrightarrow{S_1S_2}$.", r: "premier côté du parallélogramme." },
      b: { n: "écart en y de $S_1$ vers $S_3$", what: "$y_3-y_1$ : composante verticale de $\\overrightarrow{S_1S_3}$.", r: "se multiplie à $x_2-x_1$." },
      c: { n: "écart en y de $S_1$ vers $S_2$", what: "$y_2-y_1$.", r: "se multiplie à $x_3-x_1$ ; le signe − donne le déterminant." },
      d: { n: "écart en x de $S_1$ vers $S_3$", what: "$x_3-x_1$.", r: "composante horizontale de $\\overrightarrow{S_1S_3}$.", w: "La valeur absolue rend l'aire positive quel que soit le sens de numérotation (horaire ou non)." }
    },
    steps: [
      { on: ['a', 'c'], t: "Premier vecteur : $\\overrightarrow{S_1S_2}=({{a}},\\,{{c}})$ (déplacement en $x$, puis en $y$)." },
      { on: ['d', 'b'], t: "Second vecteur : $\\overrightarrow{S_1S_3}=({{d}},\\,{{b}})$." },
      { on: ['a', 'b', 'c', 'd'], t: "Leur **déterminant** $ab-cd$ donne l'aire (algébrique) du parallélogramme. Il change de signe si on inverse l'orientation, d'où la valeur absolue." },
      { on: ['h'], t: "Le triangle est la **moitié** du parallélogramme : on multiplie par {{h}}." }
    ],
    live: { title: "S₁=(0,0), S₂=(4,0), S₃=(x₃, y₃) : qu'est-ce qui compte ?", vars: [{ k: 'x', label: R`$x_3$`, min: -2, max: 6, step: .5, val: 1 }, { k: 'y', label: R`$y_3$`, min: .5, max: 5, step: .5, val: 3 }],
      out: (v, c, f) => `aire = ½ |4 × ${f(v.y, 1)} − 0 × ${f(v.x, 1)}| = <span class="big">${f(2 * v.y, 2)}</span><br>Change $x_3$ : l'aire **ne bouge pas** (même base, même hauteur). Seule la hauteur $y_3$ compte.` }
  });

  XF.add('rayons', {
    title: "rayon du cercle inscrit",
    tex: R`[[r|r_T]] \;=\; \dfrac{[[m|\mathrm{mes}(T)]]}{[[d|d_T]]}\qquad\text{avec}\qquad [[d2|d_T=\tfrac12\,(L_1+L_2+L_3)]]`,
    say: "On découpe le triangle en 3 petits triangles qui ont pour sommet commun le **centre du cercle inscrit** : chacun a pour base une arête $L_i$ et pour hauteur $r$. Leur aire totale est $\\frac12 r\\,(L_1+L_2+L_3)=r\\,d_T$.",
    vars: {
      r: { n: "rayon du cercle inscrit", what: "distance du centre du cercle inscrit à chacun des trois côtés.", r: "l'« épaisseur » du triangle, utilisée dans la qualité $Q_T$." },
      m: { n: "aire du triangle", what: "$\\mathrm{mes}(T)$ (mesure du triangle).", r: "au numérateur : un grand triangle a un grand cercle inscrit.", e: "À périmètre fixe, plus l'aire est grande (triangle « bien rond »), plus $r_T$ est grand." },
      d: { n: "demi-périmètre", what: "$d_T$ : la moitié de la somme des trois côtés.", r: "au dénominateur : un grand périmètre avec peu d'aire donne un petit cercle inscrit (triangle plat).", u: "en mètres (ou unité de longueur)." },
      d2: { n: "définition du demi-périmètre", what: "$d_T=\\frac12(L_1+L_2+L_3)$, où $L_i$ est la longueur de l'arête $[S_iS_{i+1}]$.", r: "somme des arêtes divisée par 2." }
    },
    steps: [
      { on: ['d2'], t: "D'abord le demi-périmètre {{d2}}." },
      { on: ['m', 'd', 'r'], t: "On découpe $T$ en trois triangles ayant pour sommet le centre du cercle inscrit : aire totale $=\\frac12 r(L_1+L_2+L_3)=r\\,d_T$, donc $r=\\mathrm{mes}(T)/d_T$." }
    ],
    live: { title: "Triangle 3-4-5 : vérifie à la main", vars: [{ k: 'a', label: R`$L_1$`, min: 3, max: 3, step: 1, val: 3 }],
      out: (v, c, f) => `aire = 6 ; $d_T$ = (3+4+5)/2 = 6 ⇒ $r_T$ = 6/6 = <span class="big">1</span> ; $h_T$ = 5 ⇒ $Q_T=\\frac{\\sqrt3}{6}\\times5\\approx1{,}44$.` }
  });

  XF.add('chaleur', {
    title: "l'équation de la chaleur stationnaire",
    tex: R`-\,[[div|\mathrm{div}]]\Big([[k|\kappa]]\;[[g|\nabla u]]\Big) \;=\; [[f|f]]\quad\text{dans }[[om|\Omega]]`,
    say: "À l'équilibre, ce qui **sort** de chaque petit volume (divergence du flux) est exactement ce que la **source** $f$ y produit. Le flux est $-\\kappa\\nabla u$ : la chaleur va du chaud vers le froid.",
    vars: {
      u: { n: "température", what: "l'inconnue.", r: "ce qu'on calcule en tout point.", u: "kelvin (K)." },
      div: { n: "divergence", what: "$\\mathrm{div}\\,\\vec v=\\sum_i\\partial_i v_i$ : mesure « combien de flux sort » d'un petit volume.", r: "traduit la conservation de l'énergie : flux sortant = chaleur produite.", w: "Elle s'applique à un **vecteur** (le flux) et donne un **scalaire**." },
      k: { n: "conductivité thermique", what: "$\\kappa(X)\\ge\\kappa_0>0$ : à quel point le matériau laisse passer la chaleur.", r: "multiplie le gradient : grand $\\kappa$ = flux important pour une même différence de température.", e: "$\\kappa\\uparrow$ ⇒ la température s'uniformise (matériau conducteur).", u: "W·m⁻¹·K⁻¹." },
      g: { n: "gradient de température", what: "$\\nabla u=(\\partial_xu,\\partial_yu)$ : la direction et l'intensité de la **plus forte augmentation** de $u$.", r: "le flux est $-\\kappa\\nabla u$ : opposé au gradient (de chaud vers froid).", w: "Le gradient pointe vers le chaud, le flux vers le froid : d'où le signe −." },
      f: { n: "source de chaleur", what: "$f(X)$ : chaleur produite ($f>0$) ou absorbée ($f<0$) par unité de volume.", r: "second membre de l'équation.", e: "$f=0$ : pas de source (mur inerte).", u: "W·m⁻³ (densité volumique de puissance)." },
      om: { n: "le domaine", what: "$\\Omega\\subset\\mathbb R^2$ : l'ensemble des points où l'on cherche $u$.", r: "la zone qu'on maille.", w: "Son bord est noté $\\Gamma=\\partial\\Omega$." }
    },
    steps: [
      { on: ['g'], t: "{{g}} : la température change dans une direction ⇒ de la chaleur circule." },
      { on: ['k', 'g'], t: "Le **flux** de chaleur est $\\vec q=-{{k}}\\,{{g}}$ : proportionnel au gradient, dirigé du chaud vers le froid (loi de Fourier)." },
      { on: ['div', 'k', 'g'], t: "{{div}} du flux : bilan « ce qui sort − ce qui rentre » d'un petit volume." },
      { on: ['f', 'div'], t: "À l'équilibre ce bilan est égal à la chaleur produite {{f}}. Le signe − du début compense celui du flux." }
    ]
  });

  XF.add('profil', {
    title: "le profil de température dans un mur",
    tex: R`u(x) \;=\; \dfrac{[[ue|u_E]]-[[ui|u_I]]}{[[e|e]]}\;[[x|x]]\;+\;[[ui2|u_I]]`,
    say: "Dans un mur homogène sans source, $u''=0$ : la température est une **droite**. Elle vaut $u_I$ à l'intérieur ($x=0$) et $u_E$ à l'extérieur ($x=e$).",
    vars: {
      ue: { n: "température extérieure", what: "$u_E$ : la valeur de $u$ en $x=e$.", r: "condition limite côté extérieur.", u: "K ou °C." },
      ui: { n: "température intérieure", what: "$u_I$ : la valeur de $u$ en $x=0$.", r: "intervient dans la pente **et** comme valeur de départ.", w: "$u_I$ apparaît deux fois : dans la pente et comme ordonnée à l'origine." },
      e: { n: "épaisseur du mur", what: "$e$ : distance entre les deux faces.", r: "dénominateur de la pente : l'écart de température est étalé sur $e$.", u: "mètres." },
      x: { n: "position dans le mur", what: "$x\\in[0,e]$ : distance à la face intérieure.", r: "la variable de la fonction $u(x)$.", e: "À $x=0$ : $u=u_I$. À $x=e$ : $u=u_E$." },
      ui2: { n: "ordonnée à l'origine", what: "$u(0)=u_I$.", r: "point de départ de la droite." }
    },
    steps: [
      { on: ['x', 'ui2'], t: "En $x=0$ (face intérieure) : $u(0)={{ui2}}$." },
      { on: ['ue', 'ui', 'e'], t: "La température varie **linéairement** : la pente $\\frac{u_E-u_I}{e}$ répartit l'écart total {{ue}} $-$ {{ui}} sur l'épaisseur {{e}} (en K/m)." },
      { on: ['ue', 'e', 'x'], t: "En $x=e$ : $u(e)=\\frac{u_E-u_I}{e}e+u_I=u_E$ ✔." }
    ],
    live: { title: "Dans un mur", vars: [{ k: 'ui', label: R`$u_I$ (°C)`, min: 10, max: 30, step: 1, val: 20 }, { k: 'ue', label: R`$u_E$ (°C)`, min: -10, max: 15, step: 1, val: -5 }, { k: 'e', label: R`$e$ (m)`, min: .05, max: 1, step: .05, val: .25 }, { k: 'x', label: 'position x/e', min: 0, max: 1, step: .05, val: .5 }],
      out: (v, c, f) => { const p = (v.ue - v.ui) / v.e, ux = p * (v.x * v.e) + v.ui; return `pente = (${v.ue} − ${v.ui}) / ${f(v.e, 2)} = <b>${f(p, 1)}</b> K/m · à x = ${f(v.x * v.e, 3)} m : $u$ = <span class="big">${f(ux, 2)} °C</span>`; } }
  });

  XF.add('robin', {
    title: "la condition de Fourier–Robin",
    tex: R`\begin{gathered}[[fl|-\kappa\,\dfrac{\partial u}{\partial \vec n}]] \;=\; [[al|\alpha]]\,\big(\,[[u|u]]-[[ue|u_E]]\,\big)\\[10pt]\text{avec}\quad [[al2|\alpha=\dfrac{\kappa}{e}=\dfrac1R]]\end{gathered}`,
    say: "Le flux de chaleur qui **sort** par le bord est proportionnel à l'**écart** entre la température du bord $u$ et la température extérieure $u_E$. Le coefficient $\\alpha$ résume tout ce qu'il y a de l'autre côté (un mur d'épaisseur $e$).",
    vars: {
      fl: { n: "flux sortant", what: "$-\\kappa\\,\\partial_nu$ : chaleur qui traverse le bord par seconde et par m², dans la direction de la normale **sortante** $\\vec n$.", r: "le côté « physique » de la condition.", u: "W/m².", w: "$\\partial_nu=\\nabla u\\cdot\\vec n$ est la dérivée **dans la direction de la normale**." },
      al: { n: "facteur de transfert thermique", what: "$\\alpha$ : à quel point la chaleur s'échappe facilement par le bord.", r: "relie flux et écart de température.", e: "$\\alpha\\to0$ : bord **isolé** (Neumann : flux nul). $\\alpha\\to\\infty$ : le bord **prend** la température extérieure (Dirichlet : $u=u_E$).", u: "W·m⁻²·K⁻¹." },
      u: { n: "température du bord", what: "$u$ évaluée sur le bord $\\Gamma_F$ : inconnue du problème.", r: "à comparer à la température extérieure." },
      ue: { n: "température extérieure", what: "$u_E$ : donnée du problème.", r: "la « cible » vers laquelle le bord veut aller.", e: "Si $u=u_E$, aucun flux ne passe." },
      al2: { n: "$\\alpha$ en fonction du mur", what: "$\\alpha=\\kappa/e=1/R$, où $R=e/\\kappa$ est la **résistance thermique** du mur.", r: "un mur épais ou isolant (grand $R$) ⇒ petit $\\alpha$ ⇒ peu de pertes.", e: "Mur 2× plus épais ⇒ $\\alpha$ ÷2 ⇒ flux ÷2.", u: "$R$ en m²·K/W." }
    },
    steps: [
      { on: ['u', 'ue'], t: "{{u}} $-$ {{ue}} : l'écart de température entre le bord et l'extérieur. S'il est nul, rien ne circule." },
      { on: ['al', 'al2'], t: "Le **facteur de transfert** {{al}} dit à quel point cet écart est « payant » en flux. Il vaut $\\kappa/e$ : c'est la conductance du mur." },
      { on: ['fl'], t: "À gauche, le **flux sortant** physique. La condition l'impose égal à {{al}} × écart." },
      { on: ['al'], t: "Cas limites : $\\alpha\\to0$ ⇒ flux nul (**Neumann**, isolant parfait). $\\alpha\\to\\infty$ ⇒ $u-u_E\\to0$ (**Dirichlet**, on impose $u=u_E$)." }
    ],
    live: { title: "Un mur de conductivité κ = 0,5 W/m/K, ΔT = 25 K", vars: [{ k: 'e', label: R`épaisseur $e$ (m)`, min: .01, max: 5, step: .01, val: .25 }],
      out: (v, c, f) => { const al = .5 / v.e, q = al * 25; return `{{al2}} : $\\alpha$ = 0,5/${f(v.e, 2)} = <b class="${c('al')}">${f(al, 2)}</b> W/m²/K · $R$ = ${f(v.e / .5, 2)} m²K/W · flux = ${f(al, 2)} × 25 = <span class="big">${f(q, 1)} W/m²</span><br>${v.e > 3 ? "Très épais : $\\alpha\\approx0$ ⇒ presque Neumann (isolé)." : v.e < .03 ? "Très mince : $\\alpha$ énorme ⇒ presque Dirichlet ($u\\approx u_E$)." : ''}`; } }
  });

  XF.add('green', {
    title: "la formule de Green (intégration par parties)",
    tex: R`[[lhs|\int_\Omega \mathrm{div}(\kappa\nabla u)\,v\,dX]] \;=\; [[bd|\int_{\partial\Omega}\kappa\,\nabla u\cdot\vec n\;v\,ds]] \;-\; [[vo|\int_\Omega \kappa\,\nabla u\cdot\nabla v\,dX]]`,
    say: "C'est l'intégration par parties **en plusieurs variables** : on fait passer une dérivée de $\\kappa\\nabla u$ sur la fonction test $v$ ; il reste un terme **de bord** et un terme **de volume** où chaque fonction n'est dérivée qu'une fois.",
    vars: {
      lhs: { n: "terme de départ (ordre 2 en $u$)", what: "l'intégrale de $\\mathrm{div}(\\kappa\\nabla u)\\,v$ : il contient des **dérivées secondes** de $u$.", r: "ce qu'on veut transformer.", w: "Une dérivée seconde est contraignante : on veut l'éviter pour pouvoir utiliser des fonctions P1 (non dérivables deux fois)." },
      bd: { n: "terme de bord", what: "intégrale sur $\\partial\\Omega$ de $\\kappa\\,\\partial_nu\\;v$.", r: "il contient le **flux** $\\kappa\\partial_nu$ : c'est ici qu'on injecte les **conditions de bord** de Neumann et de Robin.", e: "Sur un bord isolé ($\\kappa\\partial_nu=0$) il **disparaît**.", w: "$\\vec n$ est la normale **unitaire sortante**." },
      vo: { n: "terme de volume (ordre 1)", what: "$\\int_\\Omega\\kappa\\nabla u\\cdot\\nabla v$ : chaque fonction n'est dérivée qu'**une fois**.", r: "devient le terme de rigidité $a(u,v)$ : symétrique en $u$ et $v$.", e: "Ne demande que des fonctions « $H^1$ » (dérivées de carré intégrable) : les fonctions P1 conviennent." }
    },
    steps: [
      { on: ['lhs'], t: "Au départ : {{lhs}}, avec une dérivée seconde de $u$." },
      { on: ['vo'], t: "On **reporte une dérivée sur $v$** : il reste {{vo}}, symétrique en $(u,v)$ et d'ordre 1." },
      { on: ['bd'], t: "L'intégration par parties laisse un **terme de bord** {{bd}} : exactement l'endroit où entreront les conditions aux limites." }
    ]
  });

  XF.add('variationnel', {
    title: "la formulation variationnelle",
    tex: R`\begin{aligned}[[a|a(u,v)]] &= [[vol|\int_\Omega \kappa\,\nabla u\cdot\nabla v\,dX]] \;+\; [[bor|\int_{\Gamma_F}\alpha\,u\,v\,dS]]\\[8pt] [[L|L(v)]] &= [[src|\int_\Omega f\,v\,dX]] \;+\; [[ext|\int_{\Gamma_F}\alpha\,u_E\,v\,dS]]\end{aligned}`,
    say: "On cherche $u$ tel que $a(u,v)=L(v)$ pour **toute** fonction test $v$. $a$ contient tout ce qui dépend de l'inconnue $u$ ; $L$ tout ce qui est **donné** (sources et température extérieure).",
    vars: {
      a: { n: "forme bilinéaire", what: "$a(u,v)$ : linéaire en $u$ et en $v$, **symétrique**.", r: "côté **inconnue** : la partie qui multiplie $u$.", w: "Dans la matrice $A_{IJ}=a(\\psi_J,\\psi_I)$." },
      vol: { n: "rigidité (volume)", what: "$\\int_\\Omega\\kappa\\nabla u\\cdot\\nabla v$.", r: "la diffusion de la chaleur : elle pénalise les variations brusques de $u$.", e: "$\\kappa$ grand ⇒ terme dominant." },
      bor: { n: "poids (bord)", what: "$\\int_{\\Gamma_F}\\alpha\\,u\\,v$ sur la partie du bord en Robin.", r: "les pertes thermiques par le bord ; il rend $a$ **coercive** (solution unique).", e: "$\\alpha$ grand : bord quasi imposé (Dirichlet)." },
      L: { n: "forme linéaire (second membre)", what: "$L(v)$ : linéaire en $v$.", r: "côté **données** : sources et température extérieure.", w: "Ne pas confondre avec la longueur $L$ d'une arête." },
      src: { n: "source (volume)", what: "$\\int_\\Omega f\\,v$.", r: "la chaleur produite à l'intérieur.", e: "$f=0$ ⇒ ce terme est nul." },
      ext: { n: "transfert extérieur (bord)", what: "$\\int_{\\Gamma_F}\\alpha\\,u_E\\,v$.", r: "la chaleur apportée par l'extérieur à travers le bord (si $u_E$ est plus chaud).", w: "C'est lui qui « pousse » le système quand $f=0$." }
    },
    steps: [
      { on: ['vol'], t: "{{vol}} : issu de Green (ordre 1). C'est la **rigidité**." },
      { on: ['bor'], t: "{{bor}} : le terme de bord laissé par Green, transformé grâce à Robin : $-\\kappa\\partial_nu=\\alpha(u-u_E)$. La partie en $u$ va à gauche." },
      { on: ['src', 'ext'], t: "À droite, les **données** : {{src}} et la partie $-\\alpha u_E$ qui venait de Robin, passée à droite : {{ext}}." },
      { on: ['a', 'L'], t: "Résumé : {{a}} $=$ {{L}} pour toute fonction test $v$ — c'est ce système que Galerkin va discrétiser." }
    ]
  });

  XF.add('galerkin', {
    title: "le système de Galerkin",
    tex: R`\begin{gathered}[[uh|u_h]]=\sum_{J=1}^{N}[[uj|u_J]]\,[[phi|\varphi_J]]\\[10pt]\Longrightarrow\quad \sum_{J=1}^{N}[[A|a(\varphi_J,\varphi_I)]]\,u_J=[[F|L(\varphi_I)]]\;\Longleftrightarrow\; A\,U_h=F\end{gathered}`,
    say: "On cherche $u$ comme **combinaison de $N$ fonctions simples** $\\varphi_J$. Comme la formule $a(u_h,v_h)=L(v_h)$ doit valoir pour tout $v_h$, il suffit de la tester sur chaque $\\varphi_I$ : cela donne **$N$ équations pour les $N$ coefficients $u_J$**.",
    vars: {
      uh: { n: "solution approchée", what: "$u_h$ : la fonction construite avec $N$ coefficients, élément de $V_h$.", r: "ce qu'on calcule à la place de $u$ (inconnue de dimension infinie)." },
      uj: { n: "coefficients (inconnues)", what: "$u_J$, $J=1\\dots N$ : les $N$ nombres à déterminer.", r: "en P1 : les **valeurs de $u_h$ aux sommets**.", w: "$J$ est l'indice de la colonne, $I$ celui de la ligne (équation)." },
      phi: { n: "fonctions de base", what: "$\\varphi_J$ : fonctions simples fixées à l'avance (ici les chapeaux $\\psi_J$).", r: "elles engendrent l'espace $V_h$." },
      A: { n: "coefficient de la matrice", what: "$A_{IJ}=a(\\varphi_J,\\varphi_I)$ : une **intégrale** qui couple la fonction de base $J$ à la fonction test $I$.", r: "remplit la ligne $I$, colonne $J$ de la matrice $A$.", e: "Nul si les supports de $\\varphi_I$ et $\\varphi_J$ ne se touchent pas ⇒ $A$ creuse.", w: "Attention à l'ordre : $A_{IJ}=a(\\varphi_J,\\varphi_I)$ (colonne d'abord)." },
      F: { n: "second membre", what: "$F_I=L(\\varphi_I)$.", r: "le terme **donné** de la ligne $I$." }
    },
    steps: [
      { on: ['uh', 'uj', 'phi'], t: "On pose {{uh}} $=\\sum$ {{uj}}{{phi}} : une combinaison de fonctions simples. Il reste $N$ nombres à trouver." },
      { on: ['A', 'F'], t: "En testant avec chaque $\\varphi_I$ ($I=1..N$) on obtient $N$ équations linéaires : $\\sum_J$ {{A}} $u_J=$ {{F}}." },
      { on: ['A', 'uj', 'F'], t: "Écrit en matrices : $A\\,U_h=F$, avec $A=(A_{IJ})$, $U_h=(u_J)$, $F=(F_I)$." }
    ]
  });

  XF.add('chapeau', {
    title: "la fonction chapeau P1",
    tex: R`\begin{gathered}[[psi|\psi_I(M_J)]] \;=\; [[delta|\delta_{IJ}]]\;=\;\begin{cases}1 & \text{si } [[ij|I=J]]\\ 0 & \text{sinon}\end{cases}\\[10pt]\Longrightarrow\quad u_h(M_J)=u_J\end{gathered}`,
    say: "$\\psi_I$ vaut **1 au sommet $M_I$ et 0 à tous les autres sommets** ; entre les deux elle est affine sur chaque triangle. Conséquence : dans $u_h=\\sum u_J\\psi_J$, le coefficient $u_J$ est **directement la valeur de $u_h$ au sommet $J$**.",
    vars: {
      psi: { n: "fonction chapeau du sommet $I$", what: "$\\psi_I$ : continue, affine par morceaux (P1), égale à 1 en $M_I$.", r: "fonction de base associée au sommet $I$.", e: "Son support = l'union des triangles qui touchent $M_I$ (le « chapeau »).", w: "$M_J$ est le **point** (sommet) numéro $J$." },
      delta: { n: "symbole de Kronecker", what: "$\\delta_{IJ}=1$ si $I=J$, $0$ sinon.", r: "traduit « 1 sur son sommet, 0 sur les autres ».", w: "$I$ et $J$ sont des **indices de sommets**, rien d'autre." },
      ij: { n: "même sommet", what: "$I=J$ : on évalue la fonction sur son propre sommet.", r: "seul cas où la valeur est 1." }
    },
    steps: [
      { on: ['psi'], t: "À chaque sommet $M_I$ du maillage correspond une fonction {{psi}} : une « tente » qui monte jusqu'à $M_I$." },
      { on: ['delta', 'ij'], t: "Elle vaut 1 sur **son** sommet et 0 sur tous les autres : {{delta}}." },
      { on: ['psi', 'delta'], t: "Donc en $M_J$, seul $\\psi_J$ « compte » : $u_h(M_J)=\\sum_K u_K\\psi_K(M_J)=u_J$. Les inconnues sont les **températures aux sommets**." }
    ]
  });

  XF.add('grad-psi', {
    title: "le gradient d'une fonction chapeau sur un triangle",
    tex: R`\nabla\psi_1 \;=\; \dfrac{1}{[[D|D]]}\begin{pmatrix}[[y|y_2-y_3]]\\[4pt][[x|x_3-x_2]]\end{pmatrix}\qquad D=(x_2-x_1)(y_3-y_1)-(y_2-y_1)(x_3-x_1)`,
    say: "$\\psi_1$ est une fonction **affine** : son gradient est un vecteur **constant** sur le triangle. Il est perpendiculaire à l'arête opposée $S_2S_3$ (là où $\\psi_1=0$) et sa norme est réglée pour que $\\psi_1$ monte de 0 à 1 jusqu'à $S_1$.",
    vars: {
      D: { n: "double de l'aire signée", what: "$D=2\\,\\mathrm{mes}(T)$ (au signe près).", r: "normalise : $\\psi_1$ passe de 0 sur $S_2S_3$ à 1 sur $S_1$.", e: "Triangle plus grand ⇒ $D$ grand ⇒ gradient plus petit (pente plus douce).", w: "Reste signé : ne pas prendre la valeur absolue ici." },
      y: { n: "écart vertical de $S_2$ à $S_3$", what: "$y_2-y_3$ : composante $x$ du gradient.", r: "ce vecteur est orthogonal à l'arête opposée $\\overrightarrow{S_2S_3}=(x_3-x_2,\\,y_3-y_2)$." },
      x: { n: "écart horizontal de $S_2$ à $S_3$", what: "$x_3-x_2$ : composante $y$ du gradient.", r: "avec $y_2-y_3$, forme le vecteur orthogonal à $S_2S_3$.", w: "Pour $\\psi_2,\\psi_3$ : permuter les indices circulairement ($1\\to2\\to3\\to1$)." }
    },
    steps: [
      { on: ['y', 'x'], t: "Le vecteur $({{y}},\\,{{x}})$ est **orthogonal à l'arête opposée** à $S_1$ : c'est la direction de plus forte montée de $\\psi_1$." },
      { on: ['D'], t: "On divise par {{D}} pour que la montée totale entre l'arête $S_2S_3$ ($\\psi_1=0$) et $S_1$ ($\\psi_1=1$) vaille exactement 1." }
    ],
    live: { title: "Triangle S₁=(0,0), S₂=(1,0), S₃=(x₃, y₃)", vars: [{ k: 'x3', label: R`$x_3$`, min: -1, max: 2, step: .1, val: 0 }, { k: 'y3', label: R`$y_3$`, min: .3, max: 2, step: .1, val: 1 }],
      out: (v, c, f) => { const D = v.y3, g1 = [-v.y3 / D, (v.x3 - 1) / D], g2 = [v.y3 / D, -v.x3 / D], g3 = [0, 1 / D]; return `{{D}} = ${f(D, 2)} · $\\nabla\\psi_1$ = (${f(g1[0], 2)} ; ${f(g1[1], 2)}) · $\\nabla\\psi_2$ = (${f(g2[0], 2)} ; ${f(g2[1], 2)}) · $\\nabla\\psi_3$ = (${f(g3[0], 2)} ; ${f(g3[1], 2)})<br>Somme des trois gradients = (${f(g1[0] + g2[0] + g3[0], 2)} ; ${f(g1[1] + g2[1] + g3[1], 2)}) : toujours **nulle** (car $\\psi_1+\\psi_2+\\psi_3\\equiv1$).`; } }
  });

  XF.add('k-elem', {
    title: "la matrice de rigidité élémentaire",
    tex: R`[[k|k^{t}_{ij}]] \;=\; [[kap|\kappa]]\;[[T||T|]]\;[[g|\nabla\psi_i\cdot\nabla\psi_j]]`,
    say: "Sur un triangle où $\\kappa$ est constant, les gradients des fonctions chapeaux sont constants : l'intégrale $\\int_T\\kappa\\nabla\\psi_j\\cdot\\nabla\\psi_i$ se réduit à **(conductivité) × (aire) × (produit scalaire des gradients)**.",
    vars: {
      k: { n: "coefficient élémentaire", what: "$k^t_{ij}$ : ligne $i$, colonne $j$ de la matrice $3\\times3$ du triangle $t$.", r: "mesure l'interaction entre les sommets locaux $i$ et $j$ du triangle.", w: "$i,j\\in\\{1,2,3\\}$ sont des numéros **locaux** (dans le triangle), pas globaux." },
      kap: { n: "conductivité sur le triangle", what: "$\\kappa$ supposé constant sur $T_t$.", r: "facteur multiplicatif : un matériau plus conducteur ⇒ rigidité plus grande." },
      T: { n: "aire du triangle", what: "$|T|=\\mathrm{mes}(T)$.", r: "l'intégrale d'une constante sur $T$ vaut (constante) × aire.", e: "Aire plus grande ⇒ plus de matière ⇒ plus de rigidité." },
      g: { n: "produit scalaire des gradients", what: "$\\nabla\\psi_i\\cdot\\nabla\\psi_j$ : constant sur le triangle.", r: "positif si les deux gradients pointent dans le même sens, négatif sinon.", e: "Sur la diagonale ($i=j$) : $|\\nabla\\psi_i|^2\\ge0$." }
    },
    steps: [
      { on: ['g'], t: "Comme $\\psi_i$ est affine, {{g}} est une **constante** sur le triangle." },
      { on: ['T', 'kap'], t: "On intègre une constante : on multiplie par l'**aire** {{T}}, et par {{kap}}." },
      { on: ['k'], t: "On obtient une matrice $3\\times3$ **symétrique** dont chaque ligne somme à 0 (car $\\sum_j\\nabla\\psi_j=0$) : excellent test de vérification." }
    ],
    live: { title: "Triangle de référence (0,0), (1,0), (0,1)", vars: [{ k: 'kap', label: R`$\kappa$`, min: .5, max: 5, step: .5, val: 1 }],
      out: (v, c, f) => { const a = v.kap / 2; return `$k^t=${f(a, 2)}\\begin{pmatrix}2&-1&-1\\\\-1&1&0\\\\-1&0&1\\end{pmatrix}$ (chaque ligne somme à 0). Ex. $k_{11}=\\kappa|T||\\nabla\\psi_1|^2=${v.kap}\\times\\frac12\\times2=${f(v.kap, 1)}$.`; } }
  });

  XF.add('bord', {
    title: "les matrices élémentaires d'une arête de bord",
    tex: R`\begin{gathered}[[p|p^{a}]]=\dfrac{[[al|\alpha]]\,[[L|L]]}{6}\begin{pmatrix}2&1\\1&2\end{pmatrix}\\[10pt][[e|e^{a}]]=\dfrac{[[al2|\alpha]]\,[[ue|u_E]]\,[[L2|L]]}{2}\begin{pmatrix}1\\1\end{pmatrix}\end{gathered}`,
    say: "Sur une arête de longueur $L$, les deux fonctions chapeaux sont $1-s/L$ et $s/L$. Leurs intégrales donnent le motif $\\frac L6\\bigl(\\begin{smallmatrix}2&1\\\\1&2\\end{smallmatrix}\\bigr)$ pour la matrice « poids » et $\\frac L2$ pour chaque terme du second membre.",
    vars: {
      p: { n: "matrice poids de l'arête", what: "$p^a_{ij}=\\alpha\\int_{A_a}\\psi_j\\psi_i\\,dl$ (matrice $2\\times2$).", r: "contribution des pertes thermiques à la matrice $A$ pour les deux sommets de l'arête." },
      al: { n: "facteur de transfert", what: "$\\alpha$ (supposé constant sur l'arête).", r: "plus de pertes ⇒ coefficients plus grands." },
      L: { n: "longueur de l'arête", what: "$L=|S_1S_2|$.", r: "plus l'arête est longue, plus elle « pèse ».", w: "Pas la forme linéaire $L(v)$ !" },
      e: { n: "vecteur transfert de l'arête", what: "$e^a_i=\\alpha u_E\\int_{A_a}\\psi_i\\,dl$.", r: "contribution de la température extérieure au second membre $F$." },
      al2: { n: "facteur de transfert", what: "$\\alpha$.", r: "multiplie $u_E$ : plus α est grand, plus l'extérieur « tire » le bord vers $u_E$." },
      ue: { n: "température extérieure", what: "$u_E$.", r: "la température vers laquelle le bord est tiré." },
      L2: { n: "longueur de l'arête", what: "$L$.", r: "chaque sommet reçoit la moitié de $\\alpha u_E L$ ($\\int\\psi_i=L/2$)." }
    },
    steps: [
      { on: ['L'], t: "Sur l'arête, $\\psi_1=1-s/L$ et $\\psi_2=s/L$ ($s$ = abscisse le long de l'arête)." },
      { on: ['p', 'al', 'L'], t: "$\\int\\psi_1^2=\\int\\psi_2^2=L/3$ et $\\int\\psi_1\\psi_2=L/6$ ⇒ matrice $\\frac L6\\bigl(\\begin{smallmatrix}2&1\\\\1&2\\end{smallmatrix}\\bigr)$ multipliée par {{al}}." },
      { on: ['e', 'al2', 'ue', 'L2'], t: "$\\int\\psi_i=L/2$ ⇒ chaque sommet reçoit $\\frac{\\alpha u_EL}2$." }
    ],
    live: { title: "Arête de bord", vars: [{ k: 'al', label: R`$\alpha$`, min: .5, max: 10, step: .5, val: 2 }, { k: 'L', label: R`$L$`, min: .1, max: 3, step: .1, val: 1 }, { k: 'ue', label: R`$u_E$`, min: -10, max: 30, step: 1, val: 20 }],
      out: (v, c, f) => { const a = v.al * v.L / 6; return `$p^a=\\begin{pmatrix}${f(2 * a, 3)}&${f(a, 3)}\\\\${f(a, 3)}&${f(2 * a, 3)}\\end{pmatrix}$ · $e^a=\\begin{pmatrix}${f(v.al * v.ue * v.L / 2, 2)}\\\\${f(v.al * v.ue * v.L / 2, 2)}\\end{pmatrix}$`; } }
  });

  XF.add('assemblage', {
    title: "l'assemblage : « += »",
    tex: R`[[A|A(I_i,\,I_j)]] \;\mathrel{+}=\; [[k|k^{t}_{ij}]]\qquad\text{avec}\quad [[I|(I_1,I_2,I_3)=\mathrm{tri}(t,:)]]`,
    say: "Chaque triangle $t$ calcule sa petite matrice $3\\times3$, puis **ajoute** (sans écraser !) ses 9 coefficients aux bonnes cases de la grande matrice $A$. Les cases sont repérées par les **numéros globaux** des trois sommets du triangle.",
    vars: {
      A: { n: "case de la matrice globale", what: "$A(I_i,I_j)$ : ligne $I_i$, colonne $I_j$ de $A$ ($N\\times N$).", r: "la case où l'on dépose la contribution.", w: "$I_i$ est un numéro **global** (de 1 à $N$)." },
      k: { n: "coefficient du triangle", what: "$k^t_{ij}$ : coefficient local ($i,j\\in\\{1,2,3\\}$).", r: "ce qu'on ajoute." },
      I: { n: "numérotation locale → globale", what: "$\\mathrm{tri}(t,:)$ : la ligne $t$ du tableau `tri` = les 3 sommets globaux du triangle $t$.", r: "fait le lien entre « sommet 1 du triangle $t$ » et le vrai numéro dans le maillage.", w: "Oublier ce passage local → global est l'erreur n°1 dans le TP." }
    },
    steps: [
      { on: ['I'], t: "On lit dans `tri` les numéros globaux {{I}} du triangle." },
      { on: ['k'], t: "On calcule la matrice locale $3\\times3$ : {{k}}." },
      { on: ['A', 'k'], t: "Pour chaque $(i,j)$ on **ajoute** {{k}} à {{A}} (le `+=` est essentiel : un nœud partagé par 6 triangles reçoit 6 contributions)." }
    ],
    live: { title: "Où tombent les 9 coefficients ?", vars: [{ k: 'a', label: R`$I_1$`, min: 1, max: 10, step: 1, val: 3 }, { k: 'b', label: R`$I_2$`, min: 1, max: 10, step: 1, val: 7 }, { k: 'c', label: R`$I_3$`, min: 1, max: 10, step: 1, val: 9 }],
      out: (v, c, f) => { const I = [v.a, v.b, v.c]; let s = ''; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += `$k_{${i + 1}${j + 1}}\\to A(${I[i]},${I[j]})$ &nbsp; `; return s + `<br>${new Set(I).size < 3 ? '⚠ deux indices identiques : ce ne serait pas un vrai triangle.' : 'Pas de collision ici ; un même couple $(I,J)$ reçoit plusieurs contributions quand deux triangles partagent ces sommets.'}`; } }
  });

  XF.add('energie', {
    title: "le problème de minimisation d'énergie",
    tex: R`[[J|J(v)]] \;=\; \tfrac12\,[[a|a(v,v)]]\;-\;[[L|L(v)]] \;=\; [[J0|J_0(v)]] \;+\; [[pen|\dfrac{\alpha}{2}\,\|v-u_E\|^2_{0,\Gamma_F}]] + C`,
    say: "Comme $a$ est **symétrique**, résoudre $a(u,v)=L(v)$ revient à **minimiser une énergie** $J$. En développant, le terme de bord $\\alpha uv$ devient une **pénalisation** qui force $v$ à rester proche de $u_E$ sur le bord.",
    vars: {
      J: { n: "énergie", what: "$J(v)=\\frac12a(v,v)-L(v)$ : un nombre pour chaque fonction $v$.", r: "la solution $u$ est la fonction qui **minimise** $J$." },
      a: { n: "énergie interne", what: "$a(v,v)=\\int\\kappa|\\nabla v|^2+\\int\\alpha v^2\\ge0$.", r: "pénalise les variations de $v$ (« énergie de déformation »)." },
      L: { n: "travail des données", what: "$L(v)$ : effet des sources et de l'extérieur.", r: "tire la solution vers les données." },
      J0: { n: "problème de Neumann pur", what: "$\\frac12\\int\\kappa|\\nabla v|^2-\\int fv$ : sans le bord de Robin.", r: "la partie « volume » de l'énergie." },
      pen: { n: "terme de pénalisation", what: "$\\frac\\alpha2\\|v-u_E\\|^2$ sur $\\Gamma_F$ : coûte cher si $v$ s'éloigne de $u_E$ au bord.", r: "quand $\\alpha$ est énorme, il **force** $v\\simeq u_E$ : on retrouve Dirichlet.", e: "$\\alpha=10^8$ ⇒ Dirichlet numérique (astuce du TP)." }
    },
    steps: [
      { on: ['J', 'a', 'L'], t: "Une énergie = énergie interne {{a}} moins travail des données {{L}}." },
      { on: ['J0', 'pen'], t: "On sépare : {{J0}} (volume) et {{pen}} (bord)." },
      { on: ['pen'], t: "Plus $\\alpha$ est grand, plus s'écarter de $u_E$ au bord coûte cher ⇒ condition de **Dirichlet** approchée." }
    ]
  });

  /* ============ chapitre 3b : élément de référence et quadrature ============ */
  XF.add('quad-ordre', {
    title: "une formule de quadrature et son ordre",
    tex: R`\int_{\hat T}\hat\varphi\,d\hat{\mathbf x}\;\simeq\;[[S|\sum_{k=1}^{n_q}]]\;[[w|\omega_k]]\;\hat\varphi\bigl([[x|\hat{\mathbf x}_k]]\bigr)`,
    say: "Une quadrature remplace une intégrale par une **somme pondérée de valeurs** de la fonction en quelques points. On juge sa qualité par son **ordre** : le plus grand degré $p$ tel que **tous** les polynômes de degré $\\le p$ soient intégrés **exactement**.",
    vars: {
      S: { n: "somme sur les points", what: "$\\sum_{k=1}^{n_q}$ : on additionne sur les $n_q$ points de quadrature.", r: "un petit nombre de points (1 à 4 pour un triangle) : c'est ce qui rend la formule bon marché." },
      w: { n: "poids", what: "$\\omega_k$ : le coefficient attaché au point $k$.", r: "règle l'importance de chaque point.", e: "Leur **somme** doit valoir $\\mathrm{mes}(\\hat T)=\\frac12$ : sinon la formule rate déjà les constantes.", w: "Un poids peut être **négatif** (comme $-\\frac52$ dans le DST de 2025)." },
      x: { n: "points de quadrature", what: "$\\hat{\\mathbf x}_k$ : les points de $\\hat T$ où l'on évalue $\\hat\\varphi$.", r: "barycentre, sommets ou milieux d'arêtes selon la formule.", e: "Une application affine les envoie sur les points **analogues** du triangle physique (milieux sur milieux)." }
    },
    steps: [
      { on: ['x'], t: "On choisit les {{x}} : par exemple les trois milieux d'arêtes de $\\hat T$." },
      { on: ['w'], t: "On leur donne des {{w}} dont la somme vaut $\\mathrm{mes}(\\hat T)=\\frac12$ (exactitude sur les constantes)." },
      { on: ['S', 'w', 'x'], t: "On approche l'intégrale par {{S}} {{w}}$\\,\\hat\\varphi($ {{x}} $)$." },
      { on: ['w'], t: "Pour connaître l'**ordre**, on teste les monômes $1,\\hat x,\\hat y,\\hat x^2,\\hat x\\hat y,\\dots$ jusqu'à la première erreur : le degré juste avant est l'ordre." }
    ],
    live: { title: "Teste une formule sur un monôme $\\hat x^a\\hat y^b$", vars: [
      { k: 'rule', label: 'formule', val: 3, opts: [{ v: 1, l: 'barycentre' }, { v: 2, l: 'sommets' }, { v: 3, l: "milieux d'arêtes" }] },
      { k: 'a', label: R`puissance $a$ de $\hat x$`, min: 0, max: 4, step: 1, val: 2 }, { k: 'b', label: R`puissance $b$ de $\hat y$`, min: 0, max: 4, step: 1, val: 0 }],
      out: (v, c, f) => { const fact = n => n <= 1 ? 1 : n * fact(n - 1), ex = fact(v.a) * fact(v.b) / fact(v.a + v.b + 2);
        const pts = { 1: [[1 / 3, 1 / 3, 1 / 2]], 2: [[0, 0, 1 / 6], [1, 0, 1 / 6], [0, 1, 1 / 6]], 3: [[.5, 0, 1 / 6], [.5, .5, 1 / 6], [0, .5, 1 / 6]] }[v.rule];
        const q = pts.reduce((s, [x, y, w]) => s + w * Math.pow(x, v.a) * Math.pow(y, v.b), 0), ok = Math.abs(q - ex) < 1e-12, deg = v.a + v.b;
        return `$\\hat x^{${v.a}}\\hat y^{${v.b}}$ (degré ${deg}) : intégrale exacte = ${f(ex, 5)} · formule = ${f(q, 5)} ⇒ <b>${ok ? 'exacte ✓' : 'différente ✗'}</b><br>${ok ? "Cette formule n'a pas encore été prise en défaut à ce degré." : "Le monôme de degré " + deg + " la met en défaut : son <b>ordre est inférieur à " + deg + "</b>."} (Ordres : barycentre 1, sommets 1, milieux d'arêtes 2.)`; } }
  });

  /* ============ chapitre 2b : Dirichlet, Neumann, Robin ============ */
  XF.add('cl-normale', {
    title: "la normale sortante, la dérivée normale et le flux sortant",
    tex: R`[[fl|-\kappa\,\partial_n u]] \;=\; [[q|\vec q\cdot\vec n]]\qquad\text{avec}\qquad [[dn|\partial_n u]] \;=\; [[gr|\nabla u]]\cdot[[n|\vec n]]`,
    say: "La chaleur qui **sort** du domaine par le bord est le **flux** $\\vec q=-\\kappa\\nabla u$ projeté sur la normale **sortante** $\\vec n$. Le signe est tout : positif = la chaleur sort, négatif = elle entre.",
    vars: {
      fl: { n: "flux sortant", what: "$-\\kappa\\,\\partial_nu$ : chaleur qui traverse le bord, par seconde et par m², en **sortant** du domaine.", r: "c'est la quantité que **Neumann** ($=g$) et **Robin** ($=\\alpha(u-u_E)$) imposent.", e: "Positif : le domaine **perd** de la chaleur par ce bord. Négatif : il en **reçoit**.", u: "W/m²." },
      q: { n: "flux de chaleur projeté", what: "$\\vec q\\cdot\\vec n$ : la composante du flux **perpendiculaire** au bord, vers l'extérieur.", r: "seule la part qui **traverse** le bord compte ; la part qui glisse le long du bord ne sort pas.", w: "$\\vec q=-\\kappa\\nabla u$ (loi de Fourier) : le signe $-$ vient de « la chaleur va du chaud vers le froid »." },
      dn: { n: "dérivée normale", what: "$\\partial_nu=\\nabla u\\cdot\\vec n$ : de combien $u$ varie quand on **sort** du domaine.", r: "la pente de $u$ dans la direction qui traverse le bord.", e: "$\\partial_nu>0$ : l'extérieur est plus **chaud** que le bord, la chaleur **entre** ⇒ flux sortant négatif.", w: "En 1D : $\\partial_nu(0)=-u'(0)$ et $\\partial_nu(L)=+u'(L)$." },
      gr: { n: "gradient de $u$", what: "$\\nabla u=(\\partial_xu,\\partial_yu)$ : vecteur de plus forte **augmentation** de $u$.", r: "pointe vers le chaud ; le flux $-\\kappa\\nabla u$ pointe donc vers le froid." },
      n: { n: "normale unitaire sortante", what: "$\\vec n$ : longueur 1, perpendiculaire au bord, dirigée vers l'**extérieur** du domaine.", r: "fixe le sens « sortant » : c'est elle qui donne les signes.", w: "Rectangle : gauche $(-1,0)$, droite $(1,0)$, bas $(0,-1)$, haut $(0,1)$. En 1D : $-1$ en $0$, $+1$ en $L$." }
    },
    steps: [
      { on: ['n'], t: "On part de la normale {{n}} : un vecteur de longueur 1 qui pointe **hors** du domaine. Rien ne marche sans elle." },
      { on: ['dn', 'gr', 'n'], t: "La dérivée normale {{dn}} est le produit scalaire du gradient {{gr}} avec {{n}} : la variation de $u$ quand on traverse le bord." },
      { on: ['q', 'fl'], t: "Le flux {{q}} qui sort vaut $-\\kappa\\nabla u\\cdot\\vec n$, c'est-à-dire {{fl}} : **moins** $\\kappa$ fois la dérivée normale." },
      { on: ['fl'], t: "Lecture du signe : si $u$ **augmente** vers l'extérieur, le flux sortant est négatif (la chaleur arrive de l'extérieur) ; si $u$ **diminue** vers l'extérieur, il est positif (la chaleur part)." }
    ],
    live: { title: "Rectangle [0,4]×[0,2], κ = 0,5 : choisis un côté et un gradient", vars: [
      { k: 'side', label: 'côté', val: 2, opts: [{ v: 1, l: 'gauche x=0' }, { v: 2, l: 'droite x=4' }, { v: 3, l: 'bas y=0' }, { v: 4, l: 'haut y=2' }] },
      { k: 'ux', label: R`$\partial_xu$ (K/m)`, min: -100, max: 100, step: 10, val: -100 }, { k: 'uy', label: R`$\partial_yu$ (K/m)`, min: -100, max: 100, step: 10, val: 0 }],
      out: (v, c, f) => { const N = { 1: [-1, 0], 2: [1, 0], 3: [0, -1], 4: [0, 1] }[v.side], dn = v.ux * N[0] + v.uy * N[1], q = -.5 * dn; return `{{n}} = (${N[0]}, ${N[1]}) · {{dn}} = ${f(v.ux, 0)}×(${N[0]}) + ${f(v.uy, 0)}×(${N[1]}) = <b class="${c('dn')}">${f(dn, 0)}</b> · {{fl}} = −0,5 × (${f(dn, 0)}) = <span class="big">${f(q, 1)} W/m²</span><br>${q > 0 ? "Positif : la chaleur <b>sort</b> du domaine par ce côté." : q < 0 ? "Négatif : la chaleur <b>entre</b> dans le domaine par ce côté." : "Nul : aucun flux ne traverse ce côté (isolé)."}`; } }
  });

  XF.add('cl-dirichlet', {
    title: "Dirichlet : l'espace de l'inconnue et celui des fonctions test",
    tex: R`\begin{gathered}[[Vg|V_g]]=\bigl\{\,v\in H^1(\Omega)\ :\ [[bc|v=u_D\ \text{ sur }\Gamma_D]]\,\bigr\}\\[8pt][[V0|V_0]]=\bigl\{\,v\in H^1(\Omega)\ :\ [[bc0|v=0\ \text{ sur }\Gamma_D]]\,\bigr\}\end{gathered}`,
    say: "Dirichlet n'entre pas dans les formules : il **restreint l'espace**. L'inconnue $u$ doit déjà valoir $u_D$ sur $\\Gamma_D$ ; les fonctions test, elles, doivent **s'annuler** sur $\\Gamma_D$ pour faire disparaître le terme de bord (dont le flux est inconnu).",
    vars: {
      Vg: { n: "espace de l'inconnue", what: "$V_g$ : les fonctions $H^1$ qui **respectent** la condition $u=u_D$ sur $\\Gamma_D$.", r: "on y **cherche** $u$.", e: "Si $u_D\\ne0$, ce n'est pas un espace vectoriel (la somme de deux éléments vaut $2u_D$ au bord) : on passe par un **relèvement** $u=u_0+\\tilde u$.", w: "Un ensemble « affine » : $V_g=u_0+V_0$." },
      bc: { n: "la condition de Dirichlet", what: "$v=u_D$ sur $\\Gamma_D$ : la valeur est **imposée**.", r: "c'est la **donnée** du problème sur ce morceau du bord." },
      V0: { n: "espace des fonctions test", what: "$V_0$ : les fonctions $H^1$ **nulles** sur $\\Gamma_D$.", r: "elles testent l'équation : elles **ne voient pas** le bord de Dirichlet.", e: "$v=0$ sur $\\Gamma_D$ ⇒ $\\int_{\\Gamma_D}\\kappa\\,\\partial_nu\\;v\\,dS=0$ : le flux **inconnu** ne gêne plus.", u: "C'est un vrai espace vectoriel." },
      bc0: { n: "version homogène", what: "$v=0$ sur $\\Gamma_D$ : la même condition avec $u_D=0$.", r: "choisie **exprès** pour annuler le terme de bord de Green sur $\\Gamma_D$.", w: "Ne pas confondre avec $u=0$ : seules les fonctions **test** sont nulles." }
    },
    steps: [
      { on: ['bc'], t: "On connaît la **valeur** de $u$ sur $\\Gamma_D$ : {{bc}}. On l'écrit dans l'espace où l'on cherche $u$." },
      { on: ['Vg'], t: "L'inconnue vit donc dans {{Vg}} : on ne cherche pas parmi **toutes** les fonctions, seulement celles qui respectent la donnée." },
      { on: ['bc0', 'V0'], t: "Pour les fonctions test on prend la version **homogène** : {{bc0}}, donc l'espace {{V0}}. Ainsi $\\int_{\\Gamma_D}\\kappa\\partial_nu\\,v=0$ et on n'a pas besoin de connaître le flux sur $\\Gamma_D$." },
      { on: ['Vg', 'V0'], t: "Moralité : {{Vg}} et {{V0}} ont la **même** forme mais des conditions différentes ($u_D$ contre $0$). Écrire $V_g=V_0$ sans que $u_D=0$ est faux." }
    ]
  });

  XF.add('cl-neumann', {
    title: "Neumann : le terme qu'il ajoute au second membre",
    tex: R`[[Lv|L(v)]] \;=\; [[src|\int_\Omega f\,v\,dX]] \;[[mn|-]]\; [[ng|\int_{\Gamma_N} g\,v\,dS]]`,
    say: "Sur $\\Gamma_N$ le flux sortant est une **donnée** $g$ : le terme de bord de Green se calcule et passe à droite avec un signe **moins**. Si $g=0$, il n'y a **rien** à ajouter.",
    vars: {
      Lv: { n: "second membre", what: "$L(v)$ : tout ce qui est **donné** (sources, flux imposés, température extérieure).", r: "devient le vecteur $F$ du système." },
      src: { n: "source de volume", what: "$\\int_\\Omega f\\,v$ : chaleur produite à l'intérieur.", r: "inchangé par la condition au bord." },
      mn: { n: "le signe moins", what: "il vient de $-\\kappa\\partial_nu=g$ puis du passage à droite : Green donne $+\\int(-\\kappa\\partial_nu)v=+\\int g\\,v$ à **gauche**, donc $-\\int g\\,v$ à droite.", r: "$g>0$ (la chaleur **sort**) agit comme un **puits** : terme négatif ✓. $g<0$ (chaleur injectée) agit comme une source ✓.", w: "L'oublier ou le mettre à l'envers inverse le sens de la chaleur." },
      ng: { n: "terme de Neumann", what: "$\\int_{\\Gamma_N}g\\,v\\,dS$ : le flux imposé, pondéré par la fonction test, sur le bord de Neumann.", r: "c'est **tout** ce que Neumann ajoute : rien dans $a(u,v)$, rien sur l'espace.", e: "$g=0$ ⇒ terme nul : un bord isolé ne coûte **aucun** code.", u: "En P1 : $-g\\,\\frac{L_a}2$ à chaque sommet d'une arête de longueur $L_a$." }
    },
    steps: [
      { on: ['src'], t: "{{src}} : le terme de volume habituel (la chaleur produite à l'intérieur)." },
      { on: ['ng'], t: "{{ng}} : la chaleur que l'on impose de faire **traverser** le bord $\\Gamma_N$, pesée par la fonction test." },
      { on: ['mn', 'ng'], t: "Le signe {{mn}} : un flux sortant positif **retire** de la chaleur au domaine, comme un puits. Un flux négatif (chaleur injectée) **ajoute**." },
      { on: ['ng'], t: "Cas $g=0$ : {{ng}} vaut $0$. C'est la condition de Neumann **homogène** : on ne fait **rien**." }
    ],
    live: { title: "Bord de Neumann de longueur 2 m", vars: [{ k: 'g', label: R`$g$ (W/m²)`, min: -30, max: 30, step: 1, val: 10 }],
      out: (v, c, f) => { const T = v.g * 2; return `{{ng}} avec $v=1$ : $g\\times|\\Gamma_N|$ = ${f(v.g, 0)} × 2 = <b class="${c('ng')}">${f(T, 0)} W</b> · terme dans {{Lv}} : <span class="big">${f(-T, 0)}</span><br>${v.g > 0 ? "$g>0$ : le bord <b>évacue</b> de la chaleur ⇒ puits ⇒ terme négatif." : v.g < 0 ? "$g<0$ : le bord <b>injecte</b> de la chaleur ⇒ source ⇒ terme positif." : "$g=0$ : bord isolé, aucun terme."}`; } }
  });

  XF.add('cl-limites', {
    title: "Robin : le « ressort » entre le bord et l'extérieur",
    tex: R`[[ecart|u-u_E]] \;=\; -\,\dfrac{[[k|\kappa]]}{[[al|\alpha]]}\;[[dn|\partial_n u]]`,
    say: "C'est la condition de Robin $-\\kappa\\partial_nu=\\alpha(u-u_E)$ réécrite pour **isoler l'écart** $u-u_E$. Elle montre les deux cas limites d'un seul coup d'œil.",
    vars: {
      ecart: { n: "écart avec l'extérieur", what: "$u-u_E$ : de combien la température du bord s'éloigne de celle de l'extérieur.", r: "ce que le « ressort » a étiré.", e: "Il est **petit** si $\\alpha$ est grand (ressort raide), **grand** si $\\alpha$ est petit." },
      k: { n: "conductivité", what: "$\\kappa$ : aptitude du matériau à conduire la chaleur.", r: "un bon conducteur ($\\kappa$ grand) laisse passer du flux **avec un faible écart**… mais le rapport qui compte est $\\kappa/\\alpha$." },
      al: { n: "facteur de transfert (raideur du ressort)", what: "$\\alpha=\\kappa/e=1/R$ : la **conductance** du mur situé derrière le bord.", r: "grand = mur mince ou conducteur ; petit = mur épais ou isolant.", e: "$\\alpha\\to\\infty$ ⇒ $u-u_E\\to0$ : **Dirichlet**. $\\alpha\\to0$ ⇒ le flux $\\alpha(u-u_E)\\to0$ : **Neumann** homogène.", u: "W·m⁻²·K⁻¹." },
      dn: { n: "dérivée normale", what: "$\\partial_nu$ au bord, dans la direction sortante.", r: "elle mesure le flux ($-\\kappa\\partial_nu$) qui traverse le bord." }
    },
    steps: [
      { on: ['ecart'], t: "À gauche, l'**écart** {{ecart}} entre le bord et l'extérieur : c'est l'élongation du ressort." },
      { on: ['k', 'al', 'dn'], t: "À droite, le flux ({{dn}}) divisé par la raideur {{al}} (et multiplié par {{k}}) : **flux = raideur × élongation**, comme pour un ressort." },
      { on: ['al', 'ecart'], t: "Si {{al}} $\\to\\infty$ (ressort infiniment raide) l'écart {{ecart}} $\\to0$ : le bord **prend** $u_E$. C'est **Dirichlet**." },
      { on: ['al', 'dn'], t: "Si {{al}} $\\to0$ (ressort infiniment mou) le flux $-\\kappa\\partial_nu=\\alpha(u-u_E)\\to0$ : aucun flux, c'est **Neumann homogène**." }
    ],
    live: { title: "Barre de longueur 1, κ = 1, u(0) = 20 imposé, Robin à droite avec u_E = −5, pas de source", vars: [{ k: 'al', label: R`$\alpha$`, val: 2, opts: [{ v: 0, l: '0 (isolé)' }, { v: .1, l: '0,1' }, { v: .5, l: '0,5' }, { v: 1, l: '1' }, { v: 2, l: '2' }, { v: 5, l: '5' }, { v: 10, l: '10' }, { v: 50, l: '50' }, { v: 1000, l: '1000' }, { v: 1e8, l: '10⁸ (Dirichlet)' }] }],
      out: (v, c, f) => { const q = 25 * v.al / (1 + v.al), u1 = 20 - q, ec = u1 + 5; return `$u(1)$ = 20 − 25α/(1+α) = <b>${f(u1, 3)}</b> · {{ecart}} = <b class="${c('ecart')}">${f(ec, 3)}</b> · flux sortant = α × écart = <span class="big">${f(q, 3)} W/m²</span><br>${v.al === 0 ? "$\\alpha=0$ : bord isolé (Neumann), $u(1)=u(0)=20$, aucun flux." : v.al >= 1e3 ? "$\\alpha$ énorme : $u(1)\\approx u_E=-5$ (Dirichlet), le flux atteint $25$." : "Régime intermédiaire : ni isolé ni imposé."}`; } }
  });

  XF.add('cl-bord', {
    title: "le terme de bord de Green, découpé en Dirichlet / Neumann / Robin",
    tex: R`\begin{aligned}\int_{\partial\Omega}(-\kappa\,\partial_nu)\,v\,dS\;=\;&\ [[d|\int_{\Gamma_D}(-\kappa\,\partial_nu)\,v\,dS]]\\ +\;&\ [[n|\int_{\Gamma_N}g\,v\,dS]]\\ +\;&\ [[r|\int_{\Gamma_R}\alpha\,(u-u_E)\,v\,dS]]\end{aligned}`,
    say: "Green laisse un terme de bord qui contient **exactement le flux sortant** $-\\kappa\\partial_nu$. On découpe le bord en trois morceaux et, sur chacun, on utilise **sa** condition : ça fait disparaître, ou transforme, l'intégrale.",
    vars: {
      d: { n: "morceau de Dirichlet", what: "le flux $-\\kappa\\partial_nu$ est **inconnu** sur $\\Gamma_D$ (on n'impose que $u$).", r: "on le fait **disparaître** en prenant $v=0$ sur $\\Gamma_D$.", e: "Ce terme **vaut zéro**, pas parce que le flux est nul, mais parce que la fonction test l'est.", w: "C'est la seule intégrale que l'on ne sait pas calculer : d'où la contrainte $v\\in V_0$." },
      n: { n: "morceau de Neumann", what: "$-\\kappa\\partial_nu=g$ est **donné** : on remplace le flux par $g$.", r: "passe à droite : $-\\int_{\\Gamma_N}gv$ dans $L(v)$.", e: "$g=0$ ⇒ disparaît." },
      r: { n: "morceau de Robin", what: "$-\\kappa\\partial_nu=\\alpha(u-u_E)$ : on remplace le flux par une expression **en $u$**.", r: "se coupe en deux : $\\int\\alpha uv$ (reste à gauche dans $a$) et $-\\int\\alpha u_Ev$ (passe à droite : $+\\int\\alpha u_Ev$ dans $L$).", e: "Positif en $u$ : il rend $a$ **coercive**." }
    },
    steps: [
      { on: ['d'], t: "{{d}} : le flux est **inconnu**, donc on **annule** cette intégrale en imposant $v=0$ sur $\\Gamma_D$. Dirichlet va dans l'**espace**." },
      { on: ['n'], t: "{{n}} : le flux est **donné** ($=g$). L'intégrale est une **donnée** : elle part au second membre, signe $-$." },
      { on: ['r'], t: "{{r}} : le flux est **proportionnel à $u$**. La partie en $u$ reste dans $a(u,v)$, la partie en $u_E$ part au second membre." },
      { on: ['d', 'n', 'r'], t: "Bilan : {{d}} disparaît, {{n}} alimente $L$, {{r}} alimente $a$ **et** $L$. Voilà d'où viennent les trois lignes du tableau récapitulatif." }
    ]
  });

  XF.add('cl-elim', {
    title: "Dirichlet par élimination : les valeurs imposées passent au second membre",
    tex: R`[[Kll|\mathbb K_{\ell\ell}]]\,[[Ul|U_\ell]] \;=\; [[Fl|F_\ell]] \;-\; [[KlD|\mathbb K_{\ell D}]]\,[[UD|U_D]]`,
    say: "On range les nœuds en **libres** ($\\ell$) et **imposés** ($D$). Les imposés sont connus : leur contribution $\\mathbb K_{\\ell D}U_D$ change de côté et on résout seulement pour les libres.",
    vars: {
      Kll: { n: "matrice réduite", what: "$\\mathbb K_{\\ell\\ell}$ : $\\mathbb K$ où l'on a **retiré** les lignes et colonnes des nœuds imposés.", r: "reste symétrique, et **inversible** dès qu'un nœud est imposé.", e: "Si l'on retire un nœud de Dirichlet, la singularité (constantes) disparaît." },
      Ul: { n: "inconnues libres", what: "$U_\\ell$ : températures aux nœuds **non** imposés.", r: "ce que l'on calcule vraiment." },
      Fl: { n: "second membre réduit", what: "$F_\\ell$ : $F$ restreint aux nœuds libres (sources, Neumann, Robin).", r: "les données du volume et des autres bords." },
      KlD: { n: "couplage libres–imposés", what: "$\\mathbb K_{\\ell D}$ : les coefficients de $\\mathbb K$ qui relient un nœud libre à un nœud imposé.", r: "non nul seulement pour les nœuds **voisins** d'un nœud imposé.", w: "Dans $\\mathbb K$, ces coefficients sont **négatifs** (ex. $-3$ dans l'exemple)." },
      UD: { n: "valeurs imposées", what: "$U_D$ : les valeurs $u_D$ aux nœuds de Dirichlet.", r: "des **données** : $U_D=0$ ⇒ rien ne change ; $U_D\\ne0$ ⇒ elles **poussent** le second membre.", e: "Sans le terme $-\\mathbb K_{\\ell D}U_D$, la valeur imposée serait **oubliée** (on aurait imposé $0$)." }
    },
    steps: [
      { on: ['Ul', 'UD'], t: "Les nœuds se rangent en deux groupes : les inconnues {{Ul}} et les valeurs imposées {{UD}} (**connues**)." },
      { on: ['Kll', 'Ul'], t: "Les équations des nœuds libres s'écrivent $\\mathbb K_{\\ell\\ell}U_\\ell+\\mathbb K_{\\ell D}U_D=F_\\ell$." },
      { on: ['KlD', 'UD'], t: "Le terme {{KlD}}{{UD}} ne contient **que des données** : on le passe à droite, avec un signe $-$." },
      { on: ['Fl', 'KlD', 'UD'], t: "Le second membre devient {{Fl}} $-$ {{KlD}}{{UD}} : **c'est ainsi qu'une valeur imposée non nulle agit sur la solution**." }
    ],
    live: { title: "Barre de longueur 1, 3 éléments, κ = 1, pas de source ; Dirichlet u(0) imposé, Robin à droite (u_E = −5)", vars: [{ k: 'uD', label: R`$u_D$ (°C)`, min: -10, max: 40, step: 1, val: 20 }, { k: 'al', label: R`$\alpha$`, min: 0, max: 10, step: .5, val: 2 }],
      out: (v, c, f) => { const s = window.CL1D && CL1D.solve({ L: 1, kappa: 1, f: 0, left: { t: 'D', v: v.uD }, right: { t: 'R', a: v.al, uE: -5 } }, 3, 'elimination'); if (!s) return "(solveur 1D non chargé)"; return `{{KlD}}{{UD}} : −(−3) × ${f(v.uD, 0)} = <b class="${c('KlD')}">${f(3 * v.uD, 1)}</b> ajouté à la 1<sup>re</sup> ligne · {{Fl}} réduit = (${f(3 * v.uD, 1)} ; 0 ; ${f(-5 * v.al, 1)})<br>{{Ul}} = (${f(s.U[1], 3)} ; ${f(s.U[2], 3)} ; ${f(s.U[3], 3)}) · avec $U_1$ = ${f(v.uD, 0)} imposé`; } }
  });

  XF.add('cl-penal', {
    title: "Dirichlet par pénalisation : un Robin avec un α énorme",
    tex: R`[[K|\mathbb K_{II}]]\;\mathrel{+}=\;[[al|\alpha_p]]\qquad\qquad [[F|F_I]]\;\mathrel{+}=\;[[al2|\alpha_p]]\,[[uD|u_D]]`,
    say: "Au lieu de retirer le nœud imposé, on **ajoute** à sa ligne un terme $\\alpha_p(U_I-u_D)$ avec $\\alpha_p$ gigantesque. Ce terme domine tout et **force** $U_I\\approx u_D$. C'est un Robin dont le « ressort » est infiniment raide.",
    vars: {
      K: { n: "diagonale du nœud imposé", what: "$\\mathbb K_{II}$ : le coefficient diagonal du nœud $I$ de Dirichlet.", r: "on lui **ajoute** $\\alpha_p$ : il devient énorme (~$10^8$).", w: "Un `+=`, pas un `=` : on garde la contribution du volume." },
      al: { n: "coefficient de pénalisation", what: "$\\alpha_p$ : un réel énorme choisi par l'utilisateur ($10^8$ dans le TP).", r: "règle le **compromis** : plus il est grand, plus Dirichlet est exact.", e: "L'erreur sur $u_D$ vaut environ flux$/\\alpha_p$. Mais trop grand ⇒ matrice mal conditionnée (conditionnement $\\approx\\alpha_p$).", u: "$10^8$ : le compromis habituel." },
      F: { n: "second membre du nœud imposé", what: "$F_I$ : le coefficient du nœud $I$ dans $F$.", r: "on lui **ajoute** $\\alpha_pu_D$." },
      al2: { n: "même coefficient", what: "$\\alpha_p$ (le même).", r: "il multiplie la valeur imposée : le couple $(\\alpha_p,\\ \\alpha_pu_D)$ fait que la ligne dit $\\alpha_p(U_I-u_D)\\approx0$." },
      uD: { n: "valeur imposée", what: "$u_D$ : la température qu'on veut au nœud $I$.", r: "elle est **encodée dans le second membre** : $\\alpha_pu_D$.", w: "Oublier ce terme revient à imposer $u_D=0$." }
    },
    steps: [
      { on: ['K', 'al'], t: "{{K}} $+=$ {{al}} : la diagonale du nœud devient gigantesque." },
      { on: ['F', 'al2', 'uD'], t: "{{F}} $+=$ {{al2}}{{uD}} : le second membre est multiplié par le même gigantesque." },
      { on: ['K', 'F'], t: "La ligne $I$ dit : $(\\mathbb K_{II}+\\alpha_p)U_I+\\sum_{J\\ne I}\\mathbb K_{IJ}U_J=F_I+\\alpha_pu_D$. Les termes « normaux » sont **négligeables** devant $\\alpha_p$ : il reste $\\alpha_pU_I\\approx\\alpha_pu_D$." },
      { on: ['al'], t: "Donc $U_I\\approx u_D$ avec une erreur d'ordre flux / {{al}}. **Pas de renumérotation, pas de changement de taille** : c'est pour cela qu'on la code en premier." }
    ],
    live: { title: "Barre, 3 éléments, κ = 1, pas de source : u(0) = 20 et u(1) = −5 imposés par pénalisation", vars: [{ k: 'p', label: R`$\alpha_p=10^p$, $p=$`, val: 8, opts: [0, 1, 2, 3, 4, 6, 8, 10, 12] }],
      out: (v, c, f) => { const ap = Math.pow(10, v.p), s = window.CL1D && CL1D.solve({ L: 1, kappa: 1, f: 0, left: { t: 'D', v: 20 }, right: { t: 'D', v: -5 } }, 3, 'penalisation', ap); if (!s) return "(solveur 1D non chargé)"; const e0 = s.U[0] - 20, e3 = s.U[3] + 5, e = Math.max(Math.abs(e0), Math.abs(e3)); return `{{al}} = 10<sup>${v.p}</sup> · $U_1$ = ${f(s.U[0], 6)} (voulu 20) · $U_4$ = ${f(s.U[3], 6)} (voulu −5)<br>erreur sur la valeur imposée : <span class="big">${e < 1e-12 ? '< 10⁻¹²' : e.toExponential(1)}</span> · prévision : flux / {{al}} = 25 / 10<sup>${v.p}</sup> = ${(25 / ap).toExponential(1)}${v.p <= 2 ? '<br>$\\alpha_p$ <b>trop petit</b> : Dirichlet est très mal respecté.' : v.p >= 10 ? '<br>$\\alpha_p$ trop grand : le conditionnement est ~$\\alpha_p$, on perd des chiffres.' : ''}`; } }
  });

  /* ============ GLOSSAIRE ============ */
  GLOSS.init({
    all: {
      'Ω': { t: R`\Omega`, n: 'le domaine', r: "la zone de l'espace où l'on cherche la solution (pièce, plaque…)." },
      'Γ': { t: R`\Gamma`, n: 'le bord', r: "$\\Gamma=\\partial\\Omega$ ; $\\Gamma_N$ = partie isolée (Neumann), $\\Gamma_F$ = partie en Fourier–Robin." },
      '∂': { t: R`\partial`, n: 'dérivée partielle', r: "$\\partial u/\\partial x$ : dérivée de $u$ par rapport à $x$ en gardant les autres variables fixes." },
      '∇': { t: R`\nabla`, n: 'gradient', r: "$\\nabla u=(\\partial_xu,\\partial_yu)$ : vecteur de la plus forte augmentation de $u$." },
      'Δ': { t: R`\Delta`, n: 'laplacien', r: "$\\Delta u=\\mathrm{div}(\\nabla u)=\\partial_{xx}u+\\partial_{yy}u$." },
      'div': { t: R`\mathrm{div}`, n: 'divergence', r: "$\\mathrm{div}\\,\\vec v=\\sum\\partial_iv_i$ : flux net qui sort d'un petit volume." },
      '∫': { t: R`\int`, n: 'intégrale', r: "somme continue : $\\int_\\Omega g\\,dX$ = somme de $g$ sur tout le domaine." },
      '∮': { t: R`\oint`, n: 'intégrale sur le bord', r: "somme sur la courbe fermée $\\partial\\Omega$." },
      '∑': { t: R`\sum`, n: 'somme', r: "$\\sum_{J=1}^{N}$ : on additionne pour $J=1,\\dots,N$." },
      'κ': { t: R`\kappa`, n: 'conductivité thermique', r: "aptitude du matériau à conduire la chaleur (W·m⁻¹·K⁻¹). Grand = bon conducteur." },
      'α': { t: R`\alpha`, n: 'facteur de transfert thermique', r: "$\\alpha=\\kappa/e=1/R$ (W·m⁻²·K⁻¹) : à quel point la chaleur s'échappe par le bord." },
      'u': { t: 'u', n: 'température', r: "l'**inconnue** du problème (en K ou °C)." },
      'u|E': { t: 'u_E', n: 'température extérieure', r: "donnée : température du milieu de l'autre côté du bord." },
      'u|I': { t: 'u_I', n: 'température intérieure', r: "donnée : température côté intérieur (modèle du mur)." },
      'u|J': { t: 'u_J', n: 'coefficient / valeur au sommet J', r: "inconnue discrète : $u_J=u_h(M_J)$." },
      'u|h': { t: 'u_h', n: 'solution approchée', r: "la combinaison de fonctions chapeaux qui approche $u$." },
      'U|h': { t: 'U_h', n: 'vecteur des inconnues', r: "$U_h=(u_1,\\dots,u_N)^T$ : températures aux $N$ sommets." },
      'f': { t: 'f', n: 'source de chaleur', r: "chaleur produite par unité de volume (W/m³) ; $f=0$ si pas de source." },
      'v': { t: 'v', n: 'fonction test', r: "fonction arbitraire par laquelle on multiplie l'équation (outil de la formulation variationnelle)." },
      'V': { t: 'V', n: 'espace de fonctions', r: "typiquement $H^1(\\Omega)$ : fonctions dont les dérivées sont de carré intégrable." },
      'n': { t: R`\vec n`, n: 'normale unitaire sortante', r: "vecteur de longueur 1, perpendiculaire au bord, dirigé vers l'extérieur." },
      'q': { t: R`\vec q`, n: 'flux de chaleur', r: "$\\vec q=-\\kappa\\nabla u$ : de chaud vers froid (W/m²)." },
      'e': { t: 'e', n: 'épaisseur de la paroi', r: "en mètres ; $\\alpha=\\kappa/e$." },
      'R': { t: 'R', n: 'résistance thermique', r: "$R=e/\\kappa$ : plus il est grand, plus le mur isole." },
      'x': { t: 'x', n: 'position', r: "abscisse (direction perpendiculaire au mur)." },
      'X': { t: 'X', n: 'point du domaine', r: "$X=(x,y)$ en 2D." },
      'a': { t: 'a', n: 'forme bilinéaire', r: "$a(u,v)$ : côté **inconnue** de la formulation variationnelle." },
      'N': { t: 'N', n: 'nombre de sommets', r: "dimension de l'espace discret $V_h$ = nombre de nœuds (= `nbn`)." },
      'I': { t: 'I', n: 'indice global (ligne)', r: "numéro de sommet, de 1 à $N$ : indexe l'équation (ligne)." },
      'J': { t: 'J', n: 'indice global (colonne)', r: "numéro de sommet, de 1 à $N$ : indexe l'inconnue (colonne)." },
      'i': { t: 'i', n: 'indice local', r: "numéro de sommet **dans le triangle** : 1, 2 ou 3." },
      'j': { t: 'j', n: 'indice local', r: "numéro de sommet dans le triangle : 1, 2 ou 3." },
      'φ': { t: R`\varphi`, n: 'fonction de base', r: "$\\varphi_J$ : fonctions simples qui engendrent $V_h$." },
      'ψ': { t: R`\psi`, n: 'fonction chapeau', r: "$\\psi_I$ : P1, vaut 1 au sommet $I$ et 0 aux autres." },
      'δ': { t: R`\delta`, n: 'symbole de Kronecker', r: "$\\delta_{IJ}=1$ si $I=J$, 0 sinon." },
      'M': { t: 'M', n: 'sommet (nœud)', r: "$M_I$ : le point du maillage numéro $I$." },
      'T': { t: 'T', n: 'triangle', r: "$T_t$ : le $t$-ième triangle du maillage." },
      'S': { t: 'S', n: 'sommet d\'un triangle', r: "$S_1,S_2,S_3$ : les trois sommets d'un triangle." },
      'L': { t: 'L', n: 'longueur / forme linéaire', r: "$L_i$ = longueur d'une arête ; $L(v)$ = second membre de la formulation variationnelle ; $L$ = longueur de l'arête de bord dans $\\alpha L/6$." },
      'h': { t: 'h', n: 'pas du maillage', r: "$h_T=\\max L_i$ : plus grande arête ; $h=\\max_Th_T$." },
      'Q': { t: 'Q', n: 'qualité', r: "$Q_T=\\frac{\\sqrt3}6\\frac{h_T}{r_T}$ (1 = équilatéral)." },
      'r': { t: 'r', n: 'rayon du cercle inscrit', r: "$r_T=\\mathrm{mes}(T)/d_T$." },
      'd': { t: 'd', n: 'demi-périmètre', r: "$d_T=\\frac12(L_1+L_2+L_3)$." },
      'D': { t: 'D', n: 'double de l\'aire signée', r: "$D=(x_2-x_1)(y_3-y_1)-(y_2-y_1)(x_3-x_1)$." },
      'mes': { t: R`\mathrm{mes}`, n: 'mesure (aire)', r: "$\\mathrm{mes}(T)$ = aire du triangle $T$." },
      'k': { t: 'k', n: 'matrice de rigidité élémentaire', r: "$k^t_{ij}$ : coefficient $3\\times3$ du triangle $t$." },
      'p': { t: 'p', n: 'matrice poids élémentaire', r: "$p^a$ : matrice $2\\times2$ d'une arête de bord." },
      'A': { t: 'A', n: 'matrice du système', r: "$N\\times N$, **creuse, symétrique, définie positive**." },
      'F': { t: 'F', n: 'second membre', r: "vecteur de $\\mathbb R^N$ : $F_I=L(\\psi_I)$." },
      'K': { t: 'K', n: 'matrice de rigidité', r: "partie volumique de $A$ : $K_{IJ}=\\int\\kappa\\nabla\\psi_J\\cdot\\nabla\\psi_I$." },
      'P': { t: 'P', n: 'matrice poids', r: "partie de bord de $A$ : $P_{IJ}=\\int_{\\Gamma_F}\\alpha\\psi_J\\psi_I$." },
      'ρ': { t: R`\rho`, n: 'masse volumique', r: "kg/m³ ; apparaît dans le terme transitoire $\\rho c_p\\partial_tu$ (nul en stationnaire)." },
      '⇒': { t: R`\Rightarrow`, n: 'implique', r: "« donc »." },
      '⟹': { t: R`\Longrightarrow`, n: 'implique', r: "« donc »." },
      '⟺': { t: R`\iff`, n: 'équivaut à', r: "même chose écrite autrement." },
      '→': { t: R`\to`, n: 'tend vers / va vers', r: "ex. $\\alpha\\to\\infty$." },
      '∞': { t: R`\infty`, n: 'infini', r: "limite d'une quantité qui grandit sans borne." },
      '∈': { t: R`\in`, n: 'appartient à', r: "ex. $u\\in V$." },
      '∀': { t: R`\forall`, n: 'pour tout', r: "$\\forall v\\in V$ : pour toute fonction test." },
      '⊂': { t: R`\subset`, n: 'inclus dans', r: "ex. $\\Omega\\subset\\mathbb R^2$." },
      'max': { t: R`\max`, n: 'maximum', r: "la plus grande valeur." },
      '≤': { t: R`\le`, n: 'inférieur ou égal', r: '' }, '≥': { t: R`\ge`, n: 'supérieur ou égal', r: '' }, '≈': { t: R`\approx`, n: 'à peu près', r: '' }
    },
    ch: {
      '1': {
        'L|i': { t: 'L_i', n: "longueur de l'arête $i$", r: "$L_i=|S_iS_{i+1}|$ (avec $S_4=S_1$)." },
        'h|T': { t: 'h_T', n: 'pas du triangle', r: "la plus grande arête." },
        'r|T': { t: 'r_T', n: 'rayon du cercle inscrit', r: "mesure l'épaisseur du triangle." },
        'Q|T': { t: 'Q_T', n: 'qualité du triangle', r: "1 pour l'équilatéral, grand si aplati." },
        'R|T': { t: 'R_T', n: 'rayon du cercle circonscrit', r: "$R_T=\\frac{L_1L_2L_3}{4\\,\\mathrm{mes}(T)}$." },
        'd|T': { t: 'd_T', n: 'demi-périmètre', r: "$\\frac12(L_1+L_2+L_3)$." },
        'x|1': { t: 'x_1', n: 'abscisse du sommet $S_1$', r: "coordonnée $x$ du premier sommet." },
        'y|1': { t: 'y_1', n: 'ordonnée du sommet $S_1$', r: "coordonnée $y$ du premier sommet." },
        'x|2': { t: 'x_2', n: 'abscisse du sommet $S_2$', r: '' }, 'y|2': { t: 'y_2', n: 'ordonnée du sommet $S_2$', r: '' },
        'x|3': { t: 'x_3', n: 'abscisse du sommet $S_3$', r: '' }, 'y|3': { t: 'y_3', n: 'ordonnée du sommet $S_3$', r: '' }
      },
      '3b': {
        'B|t': { t: R`B^t`, n: 'matrice de la transformation affine', r: "$B^t=\\begin{pmatrix}x_2-x_1&x_3-x_1\\\\y_2-y_1&y_3-y_1\\end{pmatrix}$ : ses colonnes sont les côtés $\\overrightarrow{M_1M_2}$ et $\\overrightarrow{M_1M_3}$. Inversible ssi le triangle n'est pas aplati." },
        'F|t': { t: R`F^t`, n: 'transformation de référence vers le triangle physique', r: "$F^t(\\hat{\\mathbf x})=B^t\\hat{\\mathbf x}+\\mathbf b^t$ : envoie $\\hat M_i$ sur $M_i^t$, les milieux sur les milieux, $\\hat G$ sur $G^t$." },
        'ψ|i': { t: R`\psi_i`, n: 'fonction de forme', r: "$\\psi_i^t$ (sur $T^t$) ou $\\hat\\psi_i$ (sur $\\hat T$) : affine, vaut 1 au sommet $i$ et 0 aux autres ; $\\sum_i\\psi_i=1$." },
        'ω|k': { t: R`\omega_k`, n: 'poids de quadrature', r: "coefficient du point $k$ ; la somme des poids vaut l'aire du triangle de référence ($\\frac12$)." },
        'G': { t: 'G', n: 'barycentre', r: "$\\hat G=(\\frac13,\\frac13)$ pour le triangle de référence ; $G^t=\\frac13(M_1^t+M_2^t+M_3^t)$ pour $T^t$." },
        'φ': { t: R`\varphi`, n: 'fonction à intégrer', r: "ex. $\\varphi=f\\,\\psi_i^t$ pour le vecteur source ; $\\hat\\varphi=\\varphi\\circ F^t$." }
      },
      '2b': {
        'Γ|D': { t: R`\Gamma_D`, n: 'bord de Dirichlet', r: "partie du bord où l'on **impose la valeur** de $u$ ($u=u_D$). Condition **essentielle**." },
        'Γ|N': { t: R`\Gamma_N`, n: 'bord de Neumann', r: "partie du bord où l'on **impose le flux** sortant ($-\\kappa\\partial_nu=g$). Condition **naturelle** ; $g=0$ : bord isolé." },
        'Γ|R': { t: R`\Gamma_R`, n: 'bord de Robin (Fourier)', r: "partie du bord où le flux est **proportionnel à l'écart** avec l'extérieur : $-\\kappa\\partial_nu=\\alpha(u-u_E)$. Noté $\\Gamma_F$ ailleurs dans le cours." },
        'Γ|F': { t: R`\Gamma_F`, n: 'bord de Fourier–Robin', r: "même chose que $\\Gamma_R$ (F comme Fourier)." },
        'V|g': { t: 'V_g', n: "espace de l'inconnue", r: "fonctions $H^1$ qui valent $u_D$ sur $\\Gamma_D$ : c'est là qu'on **cherche** $u$." },
        'V|0': { t: 'V_0', n: 'espace des fonctions test', r: "fonctions $H^1$ **nulles** sur $\\Gamma_D$ : elles font disparaître le flux inconnu du terme de bord." },
        'u|D': { t: 'u_D', n: 'valeur imposée (Dirichlet)', r: "donnée : la température imposée sur $\\Gamma_D$." },
        'g': { t: 'g', n: 'flux sortant imposé (Neumann)', r: "donnée : $-\\kappa\\partial_nu=g$ sur $\\Gamma_N$ (W/m²). $g>0$ : la chaleur sort ; $g<0$ : elle entre ; $g=0$ : isolé." },
        'α|p': { t: R`\alpha_p`, n: 'coefficient de pénalisation', r: "un $\\alpha$ énorme ($10^8$) qui transforme un Robin en Dirichlet approché." },
        'q': { t: R`\vec q`, n: 'flux de chaleur', r: "$\\vec q=-\\kappa\\nabla u$ ; le flux **sortant** est $\\vec q\\cdot\\vec n=-\\kappa\\partial_nu$." },
        '∂|n': { t: R`\partial_n`, n: 'dérivée normale', r: "$\\partial_nu=\\nabla u\\cdot\\vec n$ : variation de $u$ quand on **sort** du domaine. En 1D : $-u'(0)$ en $x=0$, $+u'(L)$ en $x=L$." },
        'ℓ': { t: R`\ell`, n: 'nœuds libres', r: "dans $\\mathbb K_{\\ell\\ell}$ : les nœuds où $u$ est **inconnue** (non imposée)." },
        'D': { t: 'D', n: 'nœuds de Dirichlet', r: "dans $\\mathbb K_{\\ell D}$, $U_D$ : les nœuds où la valeur est **imposée**." }
      },
      '2': { 'ρ': { t: R`\rho`, n: 'masse volumique', r: "kg/m³." }, 'c': { t: 'c', n: 'capacité thermique massique', r: "$c_p$ : énergie pour chauffer 1 kg de 1 K (J/kg/K)." } },
      '3': {
        'Γ|F': { t: R`\Gamma_F`, n: 'bord de Fourier–Robin', r: "partie du bord où la chaleur s'échange avec l'extérieur ($\\Gamma_F=\\Gamma\\setminus\\Gamma_N$)." },
        'Γ|N': { t: R`\Gamma_N`, n: 'bord de Neumann', r: "partie du bord isolée : flux nul." },
        'ψ|I': { t: R`\psi_I`, n: 'chapeau du sommet I', r: "vaut 1 en $M_I$, 0 ailleurs." },
        'ψ|J': { t: R`\psi_J`, n: 'chapeau du sommet J', r: "fonction de base d'indice colonne." },
        'k|t': { t: 'k^t', n: 'matrice de rigidité du triangle t', r: "$3\\times3$ symétrique." },
        'f|t': { t: 'f^t', n: 'vecteur source du triangle t', r: "$f^t_i=\\int_{T_t}f\\psi_i$." },
        'p|a': { t: 'p^a', n: "matrice poids de l'arête a", r: "$2\\times2$." },
        'e|a': { t: 'e^a', n: "vecteur transfert de l'arête a", r: "$2\\times1$ : $\\frac{\\alpha u_EL}2(1,1)$." }
      }
    }
  });
})();
