/* Formules décortiquées + glossaire — CHPS0703 (traitement d'images) */
(function () {
  const R = String.raw;

  XF.add('image-fn', {
    title: "une image est une fonction",
    tex: R`[[F|F]] \;:\; [[Om|\Omega]] \;\longrightarrow\; [[V|V]],\qquad [[x|x]] \;\longmapsto\; [[v|v]]`,
    say: "Une image associe, à chaque **position** $x$ de l'espace $\\Omega$, une **valeur mesurée** $v$ (une luminosité, une couleur, une densité…).",
    vars: {
      F: { n: "l'image", what: "la fonction $F$ elle-même.", r: "c'est tout l'objet : « position → valeur »." },
      Om: { n: "le support (les positions)", what: "$\\Omega\\subset\\mathbb R^d$ : l'ensemble des points où l'on mesure ; $d$ = dimension spatiale.", r: "dit **où** on regarde.", e: "$d=2$ photo, $d=3$ volume IRM ou vidéo.", u: "numérique : un ensemble **fini** de pixels." },
      V: { n: "l'espace des valeurs", what: "$V\\subset\\mathbb R^k$ : ce qu'on mesure en chaque point ; $k$ = dimension spectrale.", r: "dit **quoi** on mesure.", e: "$k=1$ niveaux de gris, $k=3$ couleur RGB, $k$ grand pour l'hyperspectral." },
      x: { n: "une position", what: "un point de $\\Omega$ (un pixel).", r: "l'argument de la fonction.", w: "En 2D : $x=(x_1,x_2)$ (ligne, colonne)." },
      v: { n: "la valeur mesurée", what: "$v=F(x)\\in V$.", r: "le contenu de l'image au point $x$.", e: "ex. 128 (gris moyen) ou $(255,0,0)$ (rouge pur)." }
    },
    steps: [{ on: ['Om', 'x'], t: "On se donne une position {{x}} dans le support {{Om}}." }, { on: ['F', 'v'], t: "L'image {{F}} renvoie la valeur {{v}}." }, { on: ['V'], t: "Les valeurs vivent dans {{V}} : un nombre (gris) ou un triplet (couleur)…" }],
    live: { title: "Quel type d'image ?", vars: [{ k: 't', label: 'type', val: 0, opts: [{ v: 0, l: 'niveaux de gris' }, { v: 1, l: 'couleur RGB' }, { v: 2, l: 'volume IRM' }, { v: 3, l: 'vidéo couleur' }] }],
      out: (v, c, f) => { const T = [[2, 1, 'photo en noir et blanc', '128'], [2, 3, 'photo couleur', '(200, 40, 40)'], [3, 1, 'volume médical', '0,73'], [3, 3, 'vidéo (2D + temps)', '(12, 98, 200)']][v.t]; return `$d=${T[0]}$ (dimension spatiale), $k=${T[1]}$ (dimension spectrale) ⇒ $F:\\mathbb R^{${T[0]}}\\to\\mathbb R^{${T[1]}}$ — ${T[2]}. Exemple de valeur : ${T[3]}.`; } }
  });

  XF.add('dim-D', {
    title: "dimension de l'espace des images",
    tex: R`[[D|D]] \;=\; [[k|k]]\;\cdot\;[[prod|\prod_{i=1}^{d}\sigma_i]]`,
    say: "Le nombre total de **cases** à remplir : (nombre de pixels) × (nombre de valeurs par pixel). Autant de nombres = un vecteur de $\\mathbb R^D$.",
    vars: {
      D: { n: "dimension de l'espace des images", what: "le nombre total de valeurs dans l'image.", r: "taille du vecteur qui représente l'image ; nombre de lignes de la matrice d'un opérateur.", e: "Une image $256\\times256$ en RGB : $D=196\\,608$." },
      k: { n: "valeurs par pixel", what: "dimension spectrale $k$ (1, 3…).", r: "multiplie le nombre de pixels." },
      prod: { n: "nombre de pixels", what: "$\\prod_{i=1}^{d}\\sigma_i=\\sigma_1\\times\\sigma_2\\times\\cdots\\times\\sigma_d$ ; $\\sigma_i$ = **taille** selon la dimension $i$ (ex. hauteur, largeur).", r: "le produit des tailles donne le nombre de positions.", w: "$\\prod$ = produit (comme $\\sum$ est une somme) ; $\\sigma_i$ ici n'a rien à voir avec un écart-type !" }
    },
    steps: [{ on: ['prod'], t: "{{prod}} : on multiplie hauteur × largeur (× profondeur…) pour avoir le nombre de pixels." }, { on: ['k'], t: "Chaque pixel porte {{k}} valeurs (1 pour du gris, 3 pour du RGB)." }, { on: ['D'], t: "{{D}} est donc la taille du vecteur : un opérateur linéaire est une matrice avec $D$ colonnes (voir chapitre 4)." }],
    live: { title: "Combien de nombres ?", vars: [{ k: 'h', label: 'hauteur', min: 1, max: 1080, step: 1, val: 256 }, { k: 'w', label: 'largeur', min: 1, max: 1920, step: 1, val: 256 }, { k: 'k', label: R`$k$`, min: 1, max: 4, step: 1, val: 3 }],
      out: (v, c, f) => `{{D}} = ${v.k} × ${v.h} × ${v.w} = <span class="big"><b class="${c('D')}">${(v.k * v.h * v.w).toLocaleString('fr-FR')}</b></span> valeurs ⇒ une matrice d'opérateur aurait ${(v.k * v.h * v.w).toLocaleString('fr-FR')}² cases (d'où l'intérêt des convolutions, creuses et structurées).` }
  });

  XF.add('indice', {
    title: "dérouler un tableau 2D en vecteur",
    tex: R`[[i|\text{indice}]] \;=\; [[x1|x_1]]\cdot[[s2|\sigma_2]] \;+\; [[x2|x_2]]`,
    say: "On lit l'image **ligne par ligne** : on saute $x_1$ lignes complètes (de $\\sigma_2$ pixels chacune), puis on avance de $x_2$ dans la ligne courante.",
    vars: {
      i: { n: "indice dans le vecteur", what: "la position du pixel dans la liste à plat (en commençant à 0).", r: "numéro du pixel dans le vecteur $V_F\\in\\mathbb R^D$." },
      x1: { n: "numéro de ligne", what: "$x_1$ : première coordonnée du pixel.", r: "nombre de lignes à sauter avant d'arriver sur sa ligne." },
      s2: { n: "largeur d'une ligne", what: "$\\sigma_2$ : nombre de pixels **par ligne** (nombre de colonnes).", r: "taille d'un saut de ligne.", w: "Le cours écrit $\\sigma_1$ : cela dépend de la convention d'axes ; retiens « nombre de pixels d'une ligne »." },
      x2: { n: "numéro de colonne", what: "$x_2$ : seconde coordonnée.", r: "décalage dans la ligne." }
    },
    steps: [{ on: ['x1', 's2'], t: "{{x1}} lignes × {{s2}} pixels par ligne = nombre de pixels qu'on a déjà passés." }, { on: ['x2'], t: "On ajoute {{x2}} pour atteindre la bonne colonne dans la ligne." }],
    live: { title: "Image à σ₂ colonnes", vars: [{ k: 's', label: R`$\sigma_2$`, min: 2, max: 20, step: 1, val: 4 }, { k: 'a', label: R`$x_1$`, min: 0, max: 9, step: 1, val: 2 }, { k: 'b', label: R`$x_2$`, min: 0, max: 19, step: 1, val: 1 }],
      out: (v, c, f) => { const b = Math.min(v.b, v.s - 1); return `indice = ${v.a} × ${v.s} + ${b} = <span class="big">${v.a * v.s + b}</span>`; } }
  });

  XF.add('direct-inverse', {
    title: "direct ou inverse : Y = H·X",
    tex: R`[[Y|Y]] \;=\; [[H|H]]\cdot[[X|X]]`,
    say: "$X$ est l'image « vraie », $H$ ce qui lui arrive (flou, bruit, filtre…), $Y$ l'image qu'on observe. **Direct** : on connaît $X$ et $H$, on calcule $Y$. **Inverse** : on connaît $Y$ (et $H$), on cherche $X$.",
    vars: {
      Y: { n: "image de sortie / observée", what: "le résultat du traitement ou ce qu'on mesure.", r: "dans un problème inverse : la **donnée**." },
      H: { n: "l'opérateur", what: "ce qui transforme une image en une autre : lissage, flou, projection tomographique, rotation…", r: "peut être une matrice (linéaire) ou une règle non linéaire.", w: "Dans certains problèmes (recalage) $H$ est lui-même l'inconnue." },
      X: { n: "image d'entrée / vraie image", what: "l'image avant traitement.", r: "dans un problème inverse : l'**inconnue** à retrouver." }
    },
    steps: [{ on: ['X', 'H', 'Y'], t: "Problème **direct** : {{X}} et {{H}} connus ⇒ on calcule {{Y}} (multiplication matrice-vecteur)." }, { on: ['Y', 'H', 'X'], t: "Problème **inverse** : on connaît {{Y}} et {{H}}, on cherche {{X}}. Si $H$ est inversible : $X=H^{-1}Y$ ; sinon on passe par l'optimisation (formule suivante)." }, { on: ['H'], t: "Cas particulier : $H$ inconnu (recalage d'images, étalonnage) : on le trouve par optimisation." }]
  });

  XF.add('regul', {
    title: "résoudre un problème inverse par optimisation",
    tex: R`[[X|X]] \;=\; \arg\min_{[[Xt|\tilde X]]}\ \Big(\ [[fid|\big\|H\,\tilde X-Y\big\|]]\ +\ [[reg|\big\|\nabla\tilde X\big\|]]\ \Big)`,
    say: "On cherche l'image $\\tilde X$ qui, une fois dégradée par $H$, **ressemble le plus à l'observation $Y$** (terme de fidélité), tout en restant **lisse** (terme de régularisation).",
    vars: {
      X: { n: "la solution", what: "l'image restaurée.", r: "le résultat de l'optimisation." },
      Xt: { n: "image candidate", what: "$\\tilde X$ : toutes les images possibles, parmi lesquelles on cherche.", r: "la **variable** d'optimisation.", w: "Le tilde dit « candidat », pas « solution »." },
      fid: { n: "terme de fidélité aux données", what: "$\\|H\\tilde X-Y\\|$ : l'écart entre ce que prédit le modèle ($H\\tilde X$) et ce qu'on a vraiment observé ($Y$).", r: "force $\\tilde X$ à expliquer les données.", e: "Petit si $\\tilde X$ est cohérente avec $Y$.", w: "Seul, il peut donner des solutions absurdes (bruit amplifié)." },
      reg: { n: "terme de régularisation", what: "$\\|\\nabla\\tilde X\\|$ : taille du gradient, mesure des variations brutales.", r: "impose de la **lissité** : lève l'ambiguïté (problème mal posé).", e: "Plus on le pondère, plus l'image est lisse (mais floue)." }
    },
    steps: [{ on: ['fid'], t: "{{fid}} : le modèle reproduit-il bien l'observation ?" }, { on: ['reg'], t: "{{reg}} : l'image est-elle lisse ? Sans ce terme, il y a trop de solutions possibles ou elles sont instables (problème mal posé au sens de Hadamard)." }, { on: ['Xt', 'X'], t: "On cherche, parmi tous les {{Xt}}, celui qui rend la **somme** des deux termes minimale : c'est {{X}}." }]
  });

  XF.add('adjacence', {
    title: "l'adjacence entre pixels",
    tex: R`[[inf|\|x-y\|_\infty = 1]] \qquad\text{et}\qquad [[un|\|x-y\|_1 = k]]`,
    say: "Deux pixels sont **adjacents** s'ils sont voisins (à distance $\\le1$ dans chaque direction, norme $\\infty$) ; la valeur $k$ de la norme $\\ell^1$ (somme des écarts) distingue **contact par une face** ($k=1$) et **contact par un coin** ($k=n$).",
    vars: {
      inf: { n: "voisin dans toutes les directions", what: "$\\|x-y\\|_\\infty=\\max_i|x_i-y_i|$ : le plus grand écart de coordonnées.", r: "$=1$ signifie « au plus 1 pixel d'écart dans chaque direction » (et pas 0 partout).", w: "$x\\ne y$ : un pixel n'est pas adjacent à lui-même." },
      un: { n: "type de contact", what: "$\\|x-y\\|_1=\\sum_i|x_i-y_i|$ : la somme des écarts.", r: "$k=1$ : **face** (4 voisins en 2D). $k=n$ : même un **coin** (8 voisins en 2D, 26 en 3D).", e: "2D : $k=1$ ⇒ 4-adjacence ; $k=2$ ⇒ 8-adjacence." }
    },
    steps: [{ on: ['inf'], t: "{{inf}} : on exclut les pixels éloignés ($\\ge2$) et le pixel lui-même." }, { on: ['un'], t: "{{un}} : en 2D, $k=1$ donne les voisins haut, bas, gauche, droite (**4-adjacence**) ; $k=2$ ajoute les diagonales (**8-adjacence**)." }],
    live: { title: "Deux pixels à (dx, dy) l'un de l'autre", vars: [{ k: 'dx', label: 'dx', min: -2, max: 2, step: 1, val: 1 }, { k: 'dy', label: 'dy', min: -2, max: 2, step: 1, val: 1 }],
      out: (v, c, f) => { const inf = Math.max(Math.abs(v.dx), Math.abs(v.dy)), un = Math.abs(v.dx) + Math.abs(v.dy); const t = inf === 0 ? "le même pixel (pas adjacent à lui-même)" : inf > 1 ? "trop éloignés : non adjacents" : un === 1 ? "contact par une face : **4-adjacents** (donc aussi 8-adjacents)" : "contact par un coin : **8-adjacents seulement**"; return `‖·‖∞ = ${inf}, ‖·‖₁ = ${un} ⇒ ${t}.`; } }
  });

  XF.add('conv', {
    title: "la convolution discrète",
    tex: R`[[out|(N*I)(x)]] \;=\; \sum_{[[y|y]]}\ [[N|N(y)]]\;\,[[I|I(x-y)]]`,
    say: "Le pixel de sortie en $x$ est une **moyenne pondérée** des pixels de l'image autour de $x$ ; les poids sont ceux du **masque** $N$.",
    vars: {
      out: { n: "image convoluée au pixel x", what: "la valeur de la nouvelle image en $x$.", r: "résultat du filtrage." },
      y: { n: "décalage dans la fenêtre", what: "$y$ parcourt les positions du masque (ex. $-1,0,+1$) : un **déplacement** autour du centre.", r: "indice de la somme : on additionne sur toute la fenêtre.", w: "C'est un décalage, pas une position absolue." },
      N: { n: "poids du masque (noyau)", what: "$N(y)$ : le coefficient associé au décalage $y$.", r: "définit **l'effet** du filtre (moyenne, gaussien, gradient…).", e: "Somme des poids = 1 : conserve la luminosité ; = 0 : filtre dérivateur." },
      I: { n: "pixel de l'image à $x-y$", what: "la valeur de l'image au pixel décalé.", r: "la donnée qu'on pondère.", w: "Le signe **−** (pas +) : c'est ce qui distingue convolution et **corrélation** ; sans effet si le masque est pair." }
    },
    steps: [{ on: ['y'], t: "On parcourt la fenêtre : {{y}} prend les valeurs $-1,0,+1$ pour un masque de 3." }, { on: ['I'], t: "Pour chaque décalage, on lit le pixel voisin {{I}}." }, { on: ['N'], t: "On le multiplie par le poids {{N}} correspondant." }, { on: ['out'], t: "On additionne tout : c'est la sortie {{out}}. En déplaçant $x$ on recommence : la même fenêtre « glisse »." }],
    live: { title: "I = (0, 0, 1, 2, 1, 0, 0) ; masque (a, b, c) sur les décalages (−1, 0, +1)", vars: [{ k: 'x', label: 'position x', min: 0, max: 6, step: 1, val: 3 }, { k: 'a', label: R`$N(-1)$`, min: 0, max: 4, step: 1, val: 1 }, { k: 'b', label: R`$N(0)$`, min: 0, max: 4, step: 1, val: 2 }, { k: 'cc', label: R`$N(+1)$`, min: 0, max: 4, step: 1, val: 1 }],
      out: (v, c, f) => { const I = [0, 0, 1, 2, 1, 0, 0], g = i => (i >= 0 && i < 7 ? I[i] : 0), W = { '-1': v.a, '0': v.b, '1': v.cc }, s = v.a + v.b + v.cc || 1; let t = 0, parts = []; for (const y of [-1, 0, 1]) { const val = W[y] * g(v.x - y); t += val; parts.push(`${W[y]}×${g(v.x - y)}`); } return `(N∗I)(${v.x}) = (${parts.join(' + ')}) / ${s} = <span class="big"><b class="${c('out')}">${f(t / s, 2)}</b></span> (somme des poids = ${s} : on normalise).`; } }
  });

  XF.add('matrice-op', {
    title: "un opérateur linéaire est une matrice",
    tex: R`[[AX|A(X)]] \;=\; \sum_{i=1}^{n}\ [[xi|x_i]]\ [[Aei|A(e_i)]]`,
    say: "Une image $X$ est une combinaison des images de base $e_i$ (« un seul pixel allumé »). Par linéarité, il suffit de savoir ce que $A$ fait à chaque $e_i$ : ces résultats sont les **colonnes** de la matrice.",
    vars: {
      AX: { n: "image transformée", what: "$A(X)$ : le résultat de l'opérateur sur l'image complète.", r: "ce qu'on veut calculer." },
      xi: { n: "valeur du pixel i", what: "$x_i$ : la $i$-ème composante de $X$ (valeur du pixel $i$).", r: "le **poids** de $e_i$ dans $X$.", w: "Ici $x_i$ est un nombre, pas une position." },
      Aei: { n: "image de l'image de base", what: "$A(e_i)$ : l'effet de $A$ sur une image qui ne contient qu'un pixel allumé.", r: "c'est la **$i$-ème colonne** de la matrice $M_A$.", e: "Pour un lissage : la petite « tache » étalée autour du pixel $i$." }
    },
    steps: [{ on: ['xi'], t: "{{xi}} : on décompose $X=\\sum x_ie_i$ (chaque pixel est une case)." }, { on: ['Aei'], t: "{{Aei}} : ce que l'opérateur fait à un seul pixel allumé. On range ces images en colonnes : $M_A=[A(e_1)\\,|\\,\\cdots\\,|\\,A(e_n)]$." }, { on: ['AX'], t: "Par linéarité : {{AX}} est la combinaison pondérée de ces colonnes, c'est-à-dire $M_A\\cdot X$." }]
  });

  XF.add('dilat-erosion', {
    title: "dilatation et érosion (binaire)",
    tex: R`\begin{gathered}[[dil|X\oplus B]] = [[uni|\bigcup_{b\in B}X_b]] = \{x+b\mid x\in X,\ b\in B\}\\[10pt][[ero|X\ominus B]] = [[cond|\{\,p\mid B_p\subseteq X\,\}]]\end{gathered}`,
    say: "**Dilatation** : on fait glisser l'élément structurant $B$ sur chaque point de $X$ et on garde tout ce qu'il recouvre (l'objet grossit). **Érosion** : on garde les positions $p$ où $B$, centré en $p$, **tient entièrement** dans $X$ (l'objet maigrit).",
    vars: {
      dil: { n: "dilatation de X par B", what: "somme de Minkowski.", r: "épaissit l'objet, bouche les petits trous, relie des parties proches.", e: "= filtre de rang **max** sur la fenêtre $B$.", w: "Ce n'est pas une convolution." },
      uni: { n: "union des translatés", what: "$X_b=X+b$ : l'objet décalé de $b$ ; on prend l'union pour tous les $b\\in B$.", r: "autre façon de voir la dilatation : « étaler $X$ dans toutes les directions de $B$ »." },
      ero: { n: "érosion de X par B", what: "soustraction de Minkowski.", r: "amincit l'objet, supprime les petits éléments.", e: "= filtre de rang **min** sur la fenêtre $B$." },
      cond: { n: "condition de l'érosion", what: "$B_p\\subseteq X$ : $B$ translaté en $p$ est inclus dans $X$.", r: "on garde $p$ seulement si $B$ « rentre » dans l'objet.", w: "$B_p=B+p$ : $B$ **centré** en $p$ (pas $X$)." }
    },
    steps: [{ on: ['uni'], t: "Dilatation : on décale $X$ de chaque vecteur $b$ de $B$ et on fait l'**union** : {{uni}}." }, { on: ['dil'], t: "Résultat {{dil}} : l'objet a grossi de la « forme » de $B$ (par ex. d'un pixel dans chaque direction pour un carré 3×3)." }, { on: ['cond', 'ero'], t: "Érosion {{ero}} : pour chaque $p$ on teste si {{cond}}. Seuls les $p$ « bien à l'intérieur » survivent." }, { on: ['dil', 'ero'], t: "Les deux sont **duales** : $(X\\oplus B)^c=X^c\\ominus\\check B$ (éroder le fond = dilater l'objet)." }]
  });

  XF.add('open-close', {
    title: "ouverture et fermeture",
    tex: R`\begin{aligned}[[g|\gamma_B]] = \delta_B\circ\varepsilon_B \qquad &[[f|\varphi_B]] = \varepsilon_B\circ\delta_B\\[8pt] X\ominus B \;\subseteq\; X\circ B \;\subseteq\; X \;&\subseteq\; X\bullet B \;\subseteq\; X\oplus B\end{aligned}`,
    say: "**Ouverture** = on érode puis on dilate (on **supprime les détails plus petits que $B$** sans déformer le reste). **Fermeture** = on dilate puis on érode (on **comble les trous** plus petits que $B$).",
    vars: {
      g: { n: "ouverture", what: "$\\gamma_B=\\delta_B\\circ\\varepsilon_B$ : d'abord l'érosion $\\varepsilon$, puis la dilatation $\\delta$.", r: "supprime pics, isthmes fins, petits objets ; **anti-extensive** ($X\\circ B\\subseteq X$) et **idempotente**.", w: "Le symbole $\\circ$ se lit « après » : on applique d'abord celle de droite." },
      f: { n: "fermeture", what: "$\\varphi_B=\\varepsilon_B\\circ\\delta_B$ : dilatation puis érosion.", r: "comble les trous et fentes fins ; **extensive** ($X\\subseteq X\\bullet B$) et idempotente." }
    },
    steps: [{ on: ['g'], t: "Ouverture {{g}} : l'érosion supprime tout ce qui est plus petit que $B$ ; la dilatation redonne leur taille aux parties qui ont survécu." }, { on: ['f'], t: "Fermeture {{f}} : la dilatation comble les petits trous ; l'érosion rend ensuite à l'objet sa taille." }, { on: ['g', 'f'], t: "On obtient la **chaîne d'inclusions** (si $0\\in B$) : l'ouverture est **dans** $X$, la fermeture **contient** $X$." }]
  });

  XF.add('gris', {
    title: "dilatation et érosion en niveaux de gris",
    tex: R`\begin{gathered}([[F|F]]\oplus B)(x) = [[mx|\bigvee_{b\in B}]]\,F(x-b)\\[10pt](F\ominus B)(x) = [[mn|\bigwedge_{b\in B}]]\,F(x+b)\end{gathered}`,
    say: "En niveaux de gris, la dilatation est simplement le **maximum local** de l'image dans la fenêtre $B$, l'érosion le **minimum local**.",
    vars: {
      F: { n: "l'image en niveaux de gris", what: "$F:U\\to V$.", r: "chaque pixel a une valeur ; on compare ces valeurs." },
      mx: { n: "maximum (supremum)", what: "$\\bigvee$ = « le plus grand de tous » pour $b\\in B$.", r: "dilatation : le pixel prend la **plus grande** valeur de sa fenêtre.", e: "Élargit les zones claires, rétrécit les zones sombres." },
      mn: { n: "minimum (infimum)", what: "$\\bigwedge$ = « le plus petit de tous ».", r: "érosion : le pixel prend la **plus petite** valeur de sa fenêtre.", e: "Élargit les zones sombres, rétrécit les zones claires." }
    },
    steps: [{ on: ['mx'], t: "Pour la dilatation, on regarde tous les voisins $F(x-b)$ dans la fenêtre et on garde {{mx}} (le max)." }, { on: ['mn'], t: "Pour l'érosion, on garde {{mn}} (le min)." }, { on: ['F'], t: "Cela revient à appliquer l'opération binaire à **toutes les images seuillées** de {{F}} (décomposition par seuillage)." }]
  });

  XF.add('seuillage', {
    title: "seuillage et décomposition plate",
    tex: R`\begin{gathered}[[Xt|X_t(F)]] = \{\,p\mid F(p)\ge [[t|t]]\,\}\\[10pt][[dec|F(p)=\bigvee\{\,t\mid p\in X_t(F)\,\}]]\end{gathered}`,
    say: "On « coupe » l'image à la hauteur $t$ : les pixels $\\ge t$ forment une image binaire. En empilant toutes ces coupes on **reconstruit** exactement l'image : une image en niveaux de gris est un empilement d'images binaires.",
    vars: {
      Xt: { n: "image seuillée", what: "$X_t(F)$ : l'ensemble des pixels dont la valeur est $\\ge t$.", r: "une image **binaire** (objet = pixels assez clairs).", e: "$t$ plus grand ⇒ ensemble plus petit : $u\\le v\\Rightarrow X_v\\subseteq X_u$." },
      t: { n: "le seuil", what: "un niveau de gris.", r: "décide ce qui est « objet » (≥ t) ou « fond » (< t)." },
      dec: { n: "décomposition plate", what: "la valeur du pixel $p$ = le **plus haut** seuil $t$ pour lequel $p$ est encore dans l'ensemble seuillé.", r: "formule de reconstruction : on retrouve $F$ à partir de toutes ses coupes.", e: "Fondement du **component tree** : un arbre de toutes les coupes." }
    },
    steps: [{ on: ['t', 'Xt'], t: "À hauteur {{t}} : {{Xt}} est l'ensemble des pixels qui dépassent le seuil." }, { on: ['dec'], t: "Un pixel de valeur 5 est dans $X_1,\\dots,X_5$ mais pas dans $X_6$ : son niveau est le **plus haut** $t$ où il apparaît ⇒ {{dec}}." }]
  });

  XF.add('bilin', {
    title: "l'interpolation bilinéaire",
    tex: R`\hat F(y) = [[w00|(1-a)(1-b)]]\,F_{00} + [[w10|a(1-b)]]\,F_{10} + [[w01|(1-a)b]]\,F_{01} + [[w11|ab]]\,F_{11}`,
    say: "Le point cherché tombe **entre 4 pixels**. On pondère chacun par sa **proximité** : plus on est près d'un pixel, plus son poids est grand. Les 4 poids somment à 1.",
    vars: {
      w00: { n: "poids du pixel en haut à gauche", what: "$(1-a)(1-b)$.", r: "grand quand le point est près du coin $(0,0)$ ($a,b$ petits)." },
      w10: { n: "poids du pixel à droite", what: "$a(1-b)$.", r: "$a$ = fraction horizontale parcourue ; grand si le point est près du pixel de droite.", w: "$a,b\\in[0,1]$ sont les **parties fractionnaires** de la position." },
      w01: { n: "poids du pixel en bas", what: "$(1-a)\\,b$.", r: "grand si le point est près du pixel du bas." },
      w11: { n: "poids du pixel en bas à droite", what: "$ab$.", r: "grand quand le point est près du coin $(1,1)$." }
    },
    steps: [{ on: ['w00', 'w10', 'w01', 'w11'], t: "Les quatre poids sont des **produits** de poids 1D : $(1-a)$ ou $a$ horizontalement, $(1-b)$ ou $b$ verticalement." }, { on: ['w00'], t: "Si $a=b=0$ (on est pile sur le pixel $(0,0)$), seul {{w00}} $=1$ : on retrouve $F_{00}$." }, { on: ['w00', 'w10', 'w01', 'w11'], t: "Leur somme vaut 1 : on obtient une **moyenne pondérée**, jamais en dehors de l'intervalle des valeurs." }],
    live: { title: "Valeurs F00=10, F10=20, F01=30, F11=40", vars: [{ k: 'a', label: R`$a$`, min: 0, max: 1, step: .05, val: .25 }, { k: 'b', label: R`$b$`, min: 0, max: 1, step: .05, val: .5 }],
      out: (v, c, f) => { const w = [(1 - v.a) * (1 - v.b), v.a * (1 - v.b), (1 - v.a) * v.b, v.a * v.b], F = [10, 20, 30, 40], t = w.reduce((s, x, i) => s + x * F[i], 0); return `poids : ${w.map(x => f(x, 3)).join(' ; ')} (somme = ${f(w.reduce((a, b) => a + b), 2)}) ⇒ $\\hat F$ = <span class="big">${f(t, 2)}</span>`; } }
  });

  XF.add('recon', {
    title: "reconstruire l'image depuis son arbre",
    tex: R`I \;=\; \bigvee_{[[X|X]]\in[[Th|\Theta]]}\ [[eta|\eta(X)]]\ \cdot\ [[ind|\mathbf 1_X]]`,
    say: "Chaque nœud $X$ de l'arbre est une région de l'image, portant une valeur $\\eta(X)$. L'image est le **maximum, pixel par pixel**, de toutes ces régions « peintes » à leur valeur.",
    vars: {
      Th: { n: "ensemble des nœuds", what: "$\\Theta$ : toutes les composantes connexes de tous les seuillages.", r: "les « briques » de l'arbre.", w: "Pour un **filtrage**, on remplace $\\Theta$ par un sous-ensemble $\\hat\\Theta$ de nœuds conservés." },
      X: { n: "un nœud (une région)", what: "un ensemble connexe de pixels.", r: "support de la région." },
      eta: { n: "valeur du nœud", what: "$\\eta(X)$ : le niveau de gris du nœud (pour un max-tree : le **minimum** de $F$ sur $X$).", r: "la valeur à laquelle on peint la région." },
      ind: { n: "fonction indicatrice", what: "$\\mathbf 1_X(p)=1$ si $p\\in X$, 0 (ou $-\\infty$) sinon.", r: "« sélectionne » les pixels de la région : $\\eta(X)\\cdot\\mathbf 1_X$ = région peinte, vide ailleurs." }
    },
    steps: [{ on: ['X', 'ind'], t: "Pour chaque nœud {{X}}, {{ind}} sélectionne ses pixels." }, { on: ['eta'], t: "On les peint à la valeur {{eta}}." }, { on: ['Th'], t: "On fait le **max** sur tous les nœuds de {{Th}} : chaque pixel garde la plus haute valeur parmi les régions qui le contiennent. C'est exactement l'image d'origine (**sans perte, réversible**)." }, { on: ['Th'], t: "**Filtrer** = ne garder que certains nœuds (ex. aire $\\ge\\lambda$) ⇒ une image plus simple, toujours $\\le I$ (anti-extensive)." }]
  });

  XF.add('gauss', {
    title: "la discrétisation de Gauss",
    tex: R`\Delta(X) \;=\; [[X|X]]\ \cap\ [[Z|\mathbb Z^{n}]] \;=\; \{\,p\in\mathbb Z^n\mid p\in X\,\}`,
    say: "Pour obtenir la version digitale d'un objet continu $X$, on **garde les points à coordonnées entières** qui sont dans $X$.",
    vars: {
      X: { n: "objet continu", what: "$X\\subset\\mathbb R^n$ : une forme (ex. un disque $x^2+y^2\\le\\rho^2$).", r: "ce qu'on veut représenter." },
      Z: { n: "la grille entière", what: "$\\mathbb Z^n$ : tous les points à coordonnées entières (les centres des pixels).", r: "les seuls points « disponibles » dans une image digitale.", w: "Le « pas » de la grille est 1 ; pour une résolution $k$ on utilise $\\frac1k\\mathbb Z^n$." }
    },
    steps: [{ on: ['Z'], t: "La grille {{Z}} est l'ensemble des centres de pixels." }, { on: ['X', 'Z'], t: "On garde ceux qui tombent dans {{X}} : l'intersection {{X}} $\\cap$ {{Z}}. Exemple : disque discret $\\{(x,y)\\in\\mathbb Z^2\\mid x^2+y^2\\le\\rho^2\\}$." }]
  });

  GLOSS.init({
    all: {
      'F': { t: 'F', n: 'une image', r: "fonction qui associe une valeur à chaque position." },
      'I': { t: 'I', n: 'une image', r: "même rôle que $F$ (image à traiter)." },
      'X': { t: 'X', n: 'une image (ou un objet)', r: "selon le chapitre : image (vecteur) ou ensemble binaire de pixels." },
      'Y': { t: 'Y', n: 'image de sortie / observée', r: "résultat d'un opérateur ou donnée d'un problème inverse." },
      'H': { t: 'H', n: 'opérateur de traitement', r: "$Y=H\\cdot X$ : ce qui transforme une image en une autre." },
      'Ω': { t: R`\Omega`, n: 'support de l\'image', r: "l'ensemble des positions (pixels)." },
      'V': { t: 'V', n: 'espace des valeurs', r: "ce que peut prendre un pixel (nombre, triplet RGB…)." },
      'd': { t: 'd', n: 'dimension spatiale', r: "2 pour une image, 3 pour un volume ou une vidéo." },
      'k': { t: 'k', n: 'dimension spectrale', r: "nombre de valeurs par pixel (1 gris, 3 couleur)." },
      'n': { t: 'n', n: 'dimension / nombre de pixels', r: "$n=|\\Omega|$ (nombre de pixels) ; ou dimension de l'espace $\\mathbb Z^n$ selon le contexte." },
      'x': { t: 'x', n: 'une position (un pixel)', r: "point du support." },
      'y': { t: 'y', n: 'une position / un décalage', r: "autre pixel, ou déplacement dans la fenêtre du masque." },
      'p': { t: 'p', n: 'un pixel', r: "point de l'espace." },
      'v': { t: 'v', n: 'valeur du pixel', r: "ce qu'on mesure en $x$." },
      'i': { t: 'i', n: 'indice', r: "compteur (numéro de pixel, de dimension…)." },
      'j': { t: 'j', n: 'indice', r: "compteur (numéro de canal, de ligne de matrice…)." },
      'σ': { t: R`\sigma`, n: 'taille selon une dimension', r: "$\\sigma_i$ = nombre de pixels le long de la dimension $i$ (largeur, hauteur…). Pas un écart-type ici !" },
      'ν': { t: R`\nu`, n: 'nombre de niveaux', r: "$\\nu_j$ : nombre de valeurs possibles du canal $j$ (256 pour 8 bits)." },
      'D': { t: 'D', n: 'dimension de l\'espace des images', r: "$D=k\\prod\\sigma_i$ : nombre total de valeurs." },
      'e': { t: 'e', n: 'image de base', r: "$e_i$ : un seul pixel allumé (1), tous les autres à 0." },
      'A': { t: 'A', n: 'opérateur linéaire', r: "application linéaire, représentée par une matrice $M_A$ de $k$ lignes et $n$ colonnes." },
      'M': { t: 'M', n: 'matrice', r: "$M_A$ : colonnes = images des vecteurs de base." },
      'N': { t: 'N', n: 'noyau (masque) de convolution', r: "$N(y)$ : poids du masque au décalage $y$ (ou ℕ, entiers naturels)." },
      '∗': { t: R`*`, n: 'convolution', r: "$N*I$ : on fait glisser le masque sur l'image en pondérant." },
      '∘': { t: R`\circ`, n: 'composition / ouverture', r: "$f\\circ g$ = « $f$ après $g$ » ; $X\\circ B$ = ouverture." },
      '•': { t: R`\bullet`, n: 'fermeture', r: "$X\\bullet B=(X\\oplus B)\\ominus B$." },
      '⊕': { t: R`\oplus`, n: 'dilatation (somme de Minkowski)', r: "$X\\oplus B$ : l'objet grossit de la forme $B$." },
      '⊖': { t: R`\ominus`, n: 'érosion (soustraction de Minkowski)', r: "$X\\ominus B$ : l'objet maigrit." },
      'B': { t: 'B', n: 'élément structurant', r: "la « fenêtre d\'observation » (carré 3×3, croix…), un petit ensemble de décalages." },
      'U': { t: 'U', n: "l'espace", r: "$\\mathbb Z^n$ ou $\\mathbb R^n$ : où vivent les images binaires." },
      'γ': { t: R`\gamma`, n: 'ouverture', r: "$\\gamma=\\delta\\circ\\varepsilon$ (érosion puis dilatation)." },
      'φ': { t: R`\varphi`, n: 'fermeture', r: "$\\varphi=\\varepsilon\\circ\\delta$ (dilatation puis érosion)." },
      'ε': { t: R`\varepsilon`, n: 'érosion', r: "$\\varepsilon_B(X)=X\\ominus B$." },
      'δ': { t: R`\delta`, n: 'dilatation', r: "$\\delta_B(X)=X\\oplus B$ (ou symbole de Kronecker selon le chapitre)." },
      'Θ': { t: R`\Theta`, n: 'ensemble des nœuds de l\'arbre', r: "toutes les régions de l'arbre de partitions." },
      'η': { t: R`\eta`, n: 'valeur d\'un nœud', r: "$\\eta(X)$ : niveau de gris associé à la région $X$." },
      'Λ': { t: R`\Lambda`, n: 'ensemble de niveau (seuillage)', r: "$\\Lambda_v(I)=\\{p\\mid I(p)\\ge v\\}$." },
      'ρ': { t: R`\rho`, n: 'partie propre / rayon', r: "$\\rho(X)$ : pixels du nœud $X$ qui ne sont dans aucun de ses enfants ; $\\rho$ = rayon d'un disque." },
      'Z': { t: R`\mathbb Z`, n: 'entiers relatifs', r: "$\\mathbb Z^n$ : la grille entière." },
      'R': { t: R`\mathbb R`, n: 'nombres réels', r: "$\\mathbb R^d$ : l'espace continu." },
      '∇': { t: R`\nabla`, n: 'gradient', r: "vecteur des dérivées partielles : mesure les variations." },
      'arg': { t: R`\arg`, n: 'argument', r: "$\\arg\\min f$ : la valeur où $f$ est minimale." },
      'min': { t: R`\min`, n: 'minimum', r: "la plus petite valeur." },
      'max': { t: R`\max`, n: 'maximum', r: "la plus grande valeur." },
      '⋁': { t: R`\bigvee`, n: 'supremum (max)', r: "le plus grand de tous les éléments." },
      '⋀': { t: R`\bigwedge`, n: 'infimum (min)', r: "le plus petit de tous les éléments." },
      '∑': { t: R`\sum`, n: 'somme', r: "additionne les termes." },
      '∏': { t: R`\prod`, n: 'produit', r: "multiplie les termes : $\\prod\\sigma_i=\\sigma_1\\times\\cdots\\times\\sigma_d$." },
      '∪': { t: R`\cup`, n: 'union', r: "ensemble des éléments appartenant à l'un **ou** l'autre." },
      '∩': { t: R`\cap`, n: 'intersection', r: "éléments communs aux deux ensembles." },
      '⊆': { t: R`\subseteq`, n: 'inclus dans', r: "$A\\subseteq B$ : tout élément de $A$ est dans $B$." },
      '⊂': { t: R`\subset`, n: 'inclus dans', r: "" },
      '∈': { t: R`\in`, n: 'appartient à', r: "$p\\in X$ : le pixel $p$ est dans $X$." },
      '∣': { t: R`\mid`, n: 'tel que', r: "$\\{x\\mid P(x)\\}$ : l'ensemble des $x$ vérifiant $P$." },
      '∀': { t: R`\forall`, n: 'pour tout', r: "" },
      '→': { t: R`\to`, n: 'va de … vers …', r: "$F:\\Omega\\to V$." },
      '↦': { t: R`\mapsto`, n: 'est envoyé sur', r: "$x\\mapsto v$ : à la position $x$ on associe la valeur $v$." },
      '⟶': { t: R`\longrightarrow`, n: 'va de … vers …', r: "" }, '⟼': { t: R`\longmapsto`, n: 'est envoyé sur', r: "" },
      '⟹': { t: R`\Longrightarrow`, n: 'implique', r: "« donc »." }, '⇒': { t: R`\Rightarrow`, n: 'implique', r: "« donc »." },
      '≤': { t: R`\le`, n: 'inférieur ou égal', r: '' }, '≥': { t: R`\ge`, n: 'supérieur ou égal', r: '' },
      '∞': { t: R`\infty`, n: 'infini', r: "norme $\\ell^\\infty$ : le plus grand écart en valeur absolue." }
    },
    ch: {
      '1': { 'x|1': { t: 'x_1', n: 'première coordonnée', r: "numéro de ligne (en 2D)." }, 'x|2': { t: 'x_2', n: 'seconde coordonnée', r: "numéro de colonne." }, 'σ|i': { t: R`\sigma_i`, n: 'taille selon la dimension i', r: "nombre de pixels le long de cet axe." }, 'σ|2': { t: R`\sigma_2`, n: 'largeur d\'une ligne', r: "nombre de pixels par ligne." } },
      '2': { 'X': { t: 'X', n: 'image (vecteur)', r: "image d'entrée ou inconnue." }, 'X̃': { t: R`\tilde X`, n: 'image candidate', r: "variable d'optimisation." }, 'H': { t: 'H', n: 'opérateur', r: "flou, bruit, projection…" } },
      '4': { 'e|i': { t: 'e_i', n: 'i-ème image de base', r: "un seul pixel allumé." }, 'x|i': { t: 'x_i', n: 'valeur du pixel i', r: "composante $i$ du vecteur-image (un nombre)." }, 'a|j,i': { t: 'a_{j,i}', n: 'coefficient de la matrice', r: "ligne $j$, colonne $i$." }, 'N': { t: 'N', n: 'noyau de convolution', r: "masque de poids." } },
      '5': { 'δ': { t: R`\delta`, n: 'dilatation', r: "$\\delta_B(X)=X\\oplus B$." }, 'X': { t: 'X', n: 'image binaire', r: "ensemble de pixels « objet »." }, 'F': { t: 'F', n: 'image en niveaux de gris', r: "fonction $U\\to V$." }, 't': { t: 't', n: 'seuil', r: "niveau de gris de coupure." }, 'T': { t: 'T', n: 'arbre', r: "$T=(\\Theta,\\lhd,\\rho,\\eta)$ : component tree." }, 'v': { t: 'v', n: 'seuil / niveau', r: "valeur de seuillage dans $\\Lambda_v$." } }
    }
  });
})();
