/* Formules décortiquées + glossaire — CHPS0701 (programmation parallèle) */
(function () {
  const R = String.raw;

  XF.add('speedup', {
    title: "accélération et efficacité",
    tex: R`[[A|\mathrm{Acc}(n)]] \;=\; \dfrac{[[ts|T_{seq}]]}{[[tp|T_{par}(n)]]}\qquad\qquad [[E|\mathrm{Eff}(n)]] \;=\; \dfrac{\mathrm{Acc}(n)}{[[n|n]]}`,
    say: "L'**accélération** dit « combien de fois plus vite ». L'**efficacité** dit quelle part de la puissance ajoutée est vraiment utile : 100 % si $n$ processeurs vont $n$ fois plus vite.",
    vars: {
      A: { n: "accélération (speedup)", what: "le facteur de gain de temps avec $n$ unités de calcul.", r: "mesure l'**apport du parallélisme** par rapport au séquentiel.", e: "Idéal : $\\mathrm{Acc}(n)=n$ (accélération linéaire).", u: "sans unité ; $\\le n$ en général.", w: "$\\mathrm{Acc}>n$ (superlinéaire) est possible mais exceptionnel (effet de cache, recherche chanceuse)." },
      ts: { n: "temps séquentiel", what: "$T_{seq}$ : temps du **meilleur algorithme séquentiel**.", r: "la référence : on se compare à ce qu'on ferait sans parallélisme.", w: "Pas forcément $T_{par}(1)$ : le code parallèle sur 1 cœur contient du surcoût inutile.", u: "secondes." },
      tp: { n: "temps parallèle", what: "$T_{par}(n)$ : temps mesuré avec $n$ unités, du début du premier au **fin du dernier**.", r: "ce qu'on cherche à réduire.", e: "Diminue quand $n$ augmente… jusqu'aux limites (Amdahl, communications).", u: "secondes." },
      E: { n: "efficacité", what: "$\\mathrm{Eff}(n)=\\mathrm{Acc}(n)/n$ : proportion d'utilisation utile des unités.", r: "dit si ajouter des processeurs « vaut le coup ».", e: "Baisse en général quand $n$ augmente (surcoût de synchronisation et de communication).", u: "entre 0 et 1 (souvent en %)." },
      n: { n: "nombre d'unités de calcul", what: "processeurs ou cœurs utilisés.", r: "divise l'accélération pour obtenir l'efficacité." }
    },
    steps: [
      { on: ['ts', 'tp'], t: "{{ts}} sur {{tp}} : si le parallèle met 4× moins de temps, le rapport vaut 4." },
      { on: ['A'], t: "{{A}} : l'accélération obtenue." },
      { on: ['E', 'n'], t: "On la divise par {{n}} : avec 10 unités et une accélération de 6,4, l'efficacité est 64 % — 36 % de la puissance est « perdue »." }
    ],
    live: { title: "Exemple du cours : séquentiel 160 s", vars: [{ k: 'tp', label: R`$T_{par}$ (s)`, min: 10, max: 160, step: 1, val: 25 }, { k: 'n', label: R`$n$`, min: 1, max: 64, step: 1, val: 10 }],
      out: (v, c, f) => { const a = 160 / v.tp; return `{{A}} = 160 / ${v.tp} = <b class="${c('A')}">${f(a, 2)}</b> · {{E}} = ${f(a, 2)} / ${v.n} = <span class="big"><b class="${c('E')}">${f(100 * a / v.n, 0)} %</b></span> ${a > v.n ? '— superlinéaire !' : ''}<br>Idéal avec ${v.n} unités : ${f(160 / v.n, 1)} s.`; } }
  });

  XF.add('amdahl', {
    title: "la loi d'Amdahl",
    tex: R`[[A|\mathrm{Acc}(n)]] \;\le\; \dfrac{1}{[[s|s]]\;+\;\dfrac{[[p|1-s]]}{[[n|n]]}} \;\le\; [[lim|\dfrac{1}{s}]]`,
    say: "Une partie $s$ du programme est **séquentielle** (impossible à paralléliser). Même avec une infinité de processeurs, elle reste : l'accélération ne peut jamais dépasser $1/s$.",
    vars: {
      A: { n: "accélération", what: "le gain de vitesse par rapport au séquentiel.", r: "ce qu'on borne." },
      s: { n: "fraction séquentielle", what: "$s\\in[0,1]$ : part du temps séquentiel qui **ne peut pas** être parallélisée (initialisations, E/S…).", r: "c'est le **goulot d'étranglement** : il fixe le plafond.", e: "$s=10\\,\\%$ ⇒ plafond ×10 ; $s=1\\,\\%$ ⇒ plafond ×100.", w: "$s$ est une **fraction du temps** (pas un nombre de lignes de code)." },
      p: { n: "fraction parallélisable", what: "$1-s$ : la part qui se répartit sur les $n$ unités.", r: "son temps est **divisé par $n$**.", e: "Plus elle est grande, plus on gagne à ajouter des processeurs." },
      n: { n: "nombre de processeurs", what: "unités de calcul disponibles.", r: "divise seulement la partie parallélisable.", e: "$n\\to\\infty$ : le terme $\\frac{1-s}{n}\\to0$ et il ne reste que $s$ au dénominateur." },
      lim: { n: "plafond théorique", what: "$1/s$ : accélération maximale avec une infinité de processeurs.", r: "la borne absolue de la loi.", e: "Le plafond ne dépend **que de $s$**." }
    },
    steps: [
      { on: ['s'], t: "Temps séquentiel = 1. Une fraction {{s}} est **incompressible** : même avec 1000 processeurs, elle prend le même temps." },
      { on: ['p', 'n'], t: "Le reste, {{p}}, est réparti sur {{n}} processeurs : il prend $\\frac{1-s}{n}$ du temps." },
      { on: ['s', 'p', 'n'], t: "Temps parallèle $\\ge s+\\frac{1-s}{n}$ (le surcoût $\\delta$ ne peut qu'**ajouter** du temps). L'accélération est l'inverse de ce temps." },
      { on: ['lim'], t: "Pour $n\\to\\infty$ : $\\mathrm{Acc}\\le\\frac1s$. Avec $s=5\\,\\%$ : 20, **quel que soit** le nombre de processeurs." }
    ],
    live: { title: "Combien de processeurs servent vraiment ?", vars: [{ k: 's', label: R`$s$`, min: .01, max: .5, step: .01, val: .1, fmt: x => Math.round(x * 100) + ' %' }, { k: 'n', label: R`$n$`, min: 1, max: 1024, step: 1, val: 64 }],
      out: (v, c, f) => { const a = 1 / (v.s + (1 - v.s) / v.n); return `{{A}} ≤ 1 / (${f(v.s, 2)} + ${f(1 - v.s, 2)}/${v.n}) = <span class="big"><b class="${c('A')}">${f(a, 2)}</b></span> · plafond $1/s$ = <b class="${c('lim')}">${f(1 / v.s, 1)}</b><br>Efficacité maximale : ${f(100 * a / v.n, 0)} %.`; } }
  });

  XF.add('gustafson', {
    title: "la loi de Gustafson (weak scaling)",
    tex: R`[[A|\mathrm{Acc}(n)]] \;=\; [[n|n]] \;-\; [[s|s']]\,\big([[n2|n]]-1\big)`,
    say: "Au lieu de garder le problème fixe (Amdahl), on **agrandit le problème avec le nombre de processeurs**. Alors la partie séquentielle pèse de moins en moins et l'accélération reste proche de $n$.",
    vars: {
      A: { n: "accélération « à l'échelle »", what: "gain obtenu quand la taille du problème croît avec $n$.", r: "montre que le parallélisme sert à traiter **de plus gros problèmes**." },
      n: { n: "nombre de processeurs", what: "$n$.", r: "terme dominant : on part de l'accélération idéale $n$." },
      s: { n: "fraction séquentielle du temps parallèle", what: "$s'$ : part du temps **d'exécution parallèle** qui est séquentielle.", r: "ce qu'on perd : $s'(n-1)$.", w: "Différente du $s$ d'Amdahl (qui est mesurée sur le temps séquentiel)." },
      n2: { n: "$n-1$", what: "les processeurs « en plus » du premier.", r: "chaque processeur supplémentaire perd une fraction $s'$ de son temps à attendre la partie séquentielle." }
    },
    steps: [{ on: ['n'], t: "Point de départ : si tout est parallèle, on gagne {{n}}." }, { on: ['s', 'n2'], t: "On retire ce qu'on perd à cause de la partie séquentielle : {{s}} par processeur additionnel." }],
    live: { title: "Gustafson contre Amdahl", vars: [{ k: 's', label: R`$s'$`, min: .01, max: .3, step: .01, val: .1, fmt: x => Math.round(x * 100) + ' %' }, { k: 'n', label: R`$n$`, min: 1, max: 1000, step: 1, val: 100 }],
      out: (v, c, f) => `Gustafson : ${v.n} − ${f(v.s, 2)}×${v.n - 1} = <span class="big"><b class="${c('A')}">${f(v.n - v.s * (v.n - 1), 1)}</b></span> contre Amdahl (problème fixe) : ${f(1 / (v.s + (1 - v.s) / v.n), 1)}.` }
  });

  XF.add('top500', {
    title: "efficacité d'une machine et GFlops/W",
    tex: R`[[eff|\eta]] = \dfrac{[[rm|R_{max}]]}{[[rp|R_{peak}]]} \qquad\qquad [[gfw|\text{GFlops/W}]] = \dfrac{R_{max}}{[[P|P_{elec}]]}`,
    say: "$R_{peak}$ est la puissance **théorique** (somme des puissances de crête) ; $R_{max}$ la puissance **mesurée** avec le benchmark LINPACK. Leur rapport dit quelle fraction du potentiel on atteint. Divisé par la consommation, on obtient l'**efficacité énergétique**.",
    vars: {
      eff: { n: "efficacité de la machine", what: "$\\eta=R_{max}/R_{peak}$.", r: "mesure l'écart entre théorie et pratique (mémoire, réseau, …).", u: "entre 0 et 1 ; typiquement 55–85 % dans le Top500." },
      rm: { n: "performance mesurée", what: "$R_{max}$ : obtenue sur le benchmark **LINPACK** (résolution d'un système linéaire dense) ; c'est la référence du Top500.", r: "numérateur des deux ratios.", u: "PFlops (10^15 opérations flottantes par seconde)." },
      rp: { n: "performance théorique", what: "$R_{peak}$ : somme des puissances théoriques de toutes les unités de calcul.", r: "plafond jamais atteint.", w: "Ne tient pas compte des accès mémoire ni du réseau." },
      gfw: { n: "efficacité énergétique", what: "performance par watt (classement Green500).", r: "combien de calculs pour chaque joule consommé.", e: "Plus élevé = machine plus « verte ».", u: "GFlops/W." },
      P: { n: "puissance électrique", what: "la consommation en watts (MW pour un supercalculateur).", r: "diviseur : plus la machine consomme, moins elle est efficace à performance égale.", w: "Convertir : 1 PFlops = $10^6$ GFlops ; 1 MW = $10^6$ W." }
    },
    steps: [{ on: ['rm', 'rp', 'eff'], t: "{{rm}} sur {{rp}} : 148,6 / 200,8 = 74 % pour le n°1 de juin 2019." }, { on: ['gfw', 'P', 'rm'], t: "Performance divisée par la puissance : $148{,}6\\times10^6$ GFlops / $10\\times10^6$ W = 14,9 GFlops/W." }],
    live: { title: "Top500", vars: [{ k: 'peak', label: R`$R_{peak}$ (PFlops)`, min: 1, max: 2000, step: 1, val: 200 }, { k: 'max', label: R`$R_{max}$ (PFlops)`, min: 1, max: 2000, step: 1, val: 148 }, { k: 'mw', label: 'conso (MW)', min: .1, max: 30, step: .1, val: 10 }],
      out: (v, c, f) => { const m = Math.min(v.max, v.peak); return `{{eff}} = ${m} / ${v.peak} = <b class="${c('eff')}">${f(100 * m / v.peak, 0)} %</b> · {{gfw}} = ${f(m * 1e6 / (v.mw * 1e6), 1)}`; } }
  });

  XF.add('brent', {
    title: "le théorème de Brent",
    tex: R`[[Tp|T_p]] \;\lesssim\; \dfrac{[[N|N]]}{[[p|p]]}\;+\;[[Tpar|T_{par}]]`,
    say: "Un algorithme conçu pour **autant de processeurs qu'on veut** peut toujours être exécuté sur $p$ processeurs réels : il suffit de répartir ses $N$ opérations, en plus de la profondeur $T_{par}$ qu'on ne peut pas éviter.",
    vars: {
      Tp: { n: "temps sur p processeurs", what: "temps de la simulation sur $p$ processeurs réels.", r: "ce qu'on majore." },
      N: { n: "nombre total d'opérations", what: "le **travail** total de l'algorithme.", r: "réparti entre les $p$ processeurs : $N/p$ par processeur." },
      p: { n: "nombre de processeurs disponibles", what: "$p$.", r: "divise le travail.", e: "Plus $p$ est grand, plus $N/p$ est petit… mais $T_{par}$ reste." },
      Tpar: { n: "temps parallèle (profondeur)", what: "le temps de l'algorithme avec un nombre illimité de processeurs (longueur du chemin critique).", r: "incompressible : même avec une infinité de processeurs, il faut au moins ça.", e: "Ajoute une constante au temps." }
    },
    steps: [{ on: ['N', 'p'], t: "Le travail {{N}} est réparti sur {{p}} processeurs : au moins $N/p$." }, { on: ['Tpar'], t: "On ajoute la profondeur {{Tpar}} : certaines opérations dépendent des précédentes, elles ne peuvent pas être simultanées." }],
    live: { title: "Exemple", vars: [{ k: 'N', label: R`$N$`, min: 100, max: 8192, step: 100, val: 1024 }, { k: 'p', label: R`$p$`, min: 1, max: 128, step: 1, val: 16 }, { k: 'T', label: R`$T_{par}$`, min: 1, max: 50, step: 1, val: 10 }],
      out: (v, c, f) => `{{Tp}} ≲ ${v.N} / ${v.p} + ${v.T} = <span class="big"><b class="${c('Tp')}">${f(v.N / v.p + v.T, 1)}</b></span> étapes (contre ${v.N} en séquentiel).` }
  });

  XF.add('reduction', {
    title: "le temps d'une réduction parallèle",
    tex: R`T(n,p) \;=\; [[loc|\Big(\dfrac{n}{p}-1\Big)\,\chi]] \;+\; [[arb|\lceil\lg p\,\rceil]]\,[[comm|(\lambda+\chi)]]`,
    say: "Deux phases : chaque processeur additionne **localement** ses $n/p$ valeurs ; puis les $p$ sommes partielles sont combinées dans un **arbre binomial** de hauteur $\\lceil\\lg p\\rceil$, où chaque étape coûte une communication plus une addition.",
    vars: {
      loc: { n: "phase de calcul local", what: "chaque processeur additionne $n/p$ valeurs : $n/p-1$ additions de durée $\\chi$.", r: "diminue quand on ajoute des processeurs ($1/p$).", e: "$p$ ×2 ⇒ ce terme ÷2.", w: "$\\chi$ = temps d'**une addition**." },
      arb: { n: "nombre d'étapes de l'arbre", what: "$\\lceil\\lg p\\rceil$ : le nombre de fois qu'on peut diviser $p$ par 2 (hauteur d'un arbre binomial).", r: "à chaque étape, deux processeurs fusionnent leurs sommes.", e: "Augmente **lentement** : $p$ ×2 ⇒ une étape de plus.", w: "$\\lg=\\log_2$. $\\lceil\\,\\rceil$ = arrondi à l'entier supérieur." },
      comm: { n: "coût d'une étape de réduction", what: "$\\lambda+\\chi$ : un message ($\\lambda$) puis une addition ($\\chi$).", r: "multiplié par le nombre d'étapes.", e: "Si $\\lambda\\gg\\chi$ (réseau lent), ce terme domine vite.", u: "$\\lambda$ = temps de communication d'une valeur." }
    },
    steps: [
      { on: ['loc'], t: "Phase 1 : les $p$ processeurs travaillent **en même temps** sur $n/p$ valeurs chacun : {{loc}}." },
      { on: ['arb', 'comm'], t: "Phase 2 : on combine les $p$ sommes en arbre : {{arb}} étapes, de coût {{comm}} chacune." },
      { on: ['loc', 'arb'], t: "**Compromis** : plus de processeurs réduit {{loc}} mais ajoute des étapes à {{arb}}. Au-delà d'un certain $p$, la communication coûte plus que le calcul économisé." }
    ],
    live: { title: "Existe-t-il un p optimal ?", vars: [{ k: 'k', label: R`$n=2^k$`, min: 6, max: 20, step: 1, val: 10, fmt: x => String(2 ** x) }, { k: 'j', label: R`$p=2^j$`, min: 0, max: 14, step: 1, val: 3, fmt: x => String(2 ** x) }, { k: 'l', label: R`$\lambda$ (en unités de $\chi$)`, min: 1, max: 100, step: 1, val: 10 }],
      out: (v, c, f) => { const n = 2 ** v.k, p = 2 ** Math.min(v.j, v.k), T = (n / p - 1) + Math.ceil(Math.log2(p)) * (v.l + 1), seq = n - 1; return `$T(${n},${p})$ = ${f(n / p - 1, 0)} + ${Math.ceil(Math.log2(p))}×${v.l + 1} = <span class="big">${f(T, 0)}</span> (séquentiel : ${seq}) ⇒ accélération ${f(seq / T, 2)}, efficacité ${f(100 * seq / T / p, 0)} %.`; } }
  });

  XF.add('cyclique', {
    title: "l'allocation cyclique (modulo)",
    tex: R`\begin{gathered}\text{tâche } [[k|k]] \;\longrightarrow\; \text{processus } [[r|k \bmod p]]\\[10pt]\text{en C : }\ \texttt{for (i = [[id|id]]; i < N; i += [[p|p]])}\end{gathered}`,
    say: "Les tâches sont distribuées « comme des cartes » : la tâche 0 au processus 0, la 1 au 1, …, la $p$ au processus 0 de nouveau. Ça équilibre la charge quand le temps par tâche est **variable**.",
    vars: {
      k: { n: "numéro de tâche", what: "$k$ de 0 à $N-1$ (ex. une des 65 536 combinaisons d'entrées du circuit).", r: "ce qu'on distribue." },
      r: { n: "reste de la division par p", what: "$k\\bmod p$ : le reste de $k$ divisé par $p$, un entier entre 0 et $p-1$.", r: "désigne le **processus** qui exécute la tâche $k$.", w: "$\\bmod$ = « modulo » = reste de la division entière." },
      id: { n: "rang du processus", what: "`id` : numéro du processus (0 à $p-1$), obtenu par `MPI_Comm_rank`.", r: "chaque processus **démarre** à sa propre valeur de `id`.", w: "Chaque processus exécute le même code mais avec un `id` différent." },
      p: { n: "nombre de processus", what: "`p` : obtenu par `MPI_Comm_size`.", r: "le **pas** de la boucle : chaque processus saute de $p$ en $p$.", e: "Les tâches `id, id+p, id+2p, …` sont à lui." }
    },
    steps: [{ on: ['id'], t: "Chaque processus commence à la tâche portant son numéro {{id}}." }, { on: ['p'], t: "Puis il avance de {{p}} en {{p}} (sauter les tâches des autres)." }, { on: ['k', 'r'], t: "Résultat : la tâche {{k}} est traitée par le processus {{r}}." }],
    live: { title: "Qui fait quoi ? (N = 16 tâches)", vars: [{ k: 'p', label: R`$p$`, min: 1, max: 8, step: 1, val: 4 }],
      out: (v, c, f) => { let s = ''; for (let i = 0; i < v.p; i++) { const t = []; for (let k = i; k < 16; k += v.p) t.push(k); s += `processus <b>${i}</b> : ${t.join(', ')}<br>`; } return s; } }
  });

  GLOSS.init({
    all: {
      'n': { t: 'n', n: 'nombre (selon le chapitre)', r: "nombre d'unités de calcul (loi d'Amdahl) ou nombre de valeurs (réduction) — voir le contexte." },
      'p': { t: 'p', n: 'nombre de processeurs', r: "unités de calcul disponibles." },
      'N': { t: 'N', n: "nombre d'opérations", r: "travail total de l'algorithme." },
      'k': { t: 'k', n: 'indice / numéro de tâche', r: "compteur : tâche $k$, ou $2^k$ valeurs." },
      'i': { t: 'i', n: 'indice', r: "compteur de boucle / numéro d'élément." },
      's': { t: 's', n: 'fraction séquentielle', r: "part du temps qui n'est pas parallélisable (Amdahl)." },
      'T': { t: 'T', n: 'un temps', r: "durée d'exécution (en secondes ou en étapes)." },
      'T|seq': { t: 'T_{seq}', n: 'temps séquentiel', r: "temps du meilleur algorithme séquentiel." },
      'T|par': { t: 'T_{par}', n: 'temps parallèle', r: "temps avec parallélisme (début du premier au fin du dernier)." },
      'Acc': { t: R`\mathrm{Acc}`, n: 'accélération (speedup)', r: "$T_{seq}/T_{par}(n)$." },
      'Eff': { t: R`\mathrm{Eff}`, n: 'efficacité', r: "$\\mathrm{Acc}(n)/n$ ; 100 % = linéaire." },
      'χ': { t: R`\chi`, n: "temps d'une addition", r: "durée d'un calcul élémentaire (khi)." },
      'λ': { t: R`\lambda`, n: 'temps de communication', r: "durée pour transférer une valeur d'une tâche à une autre (lambda)." },
      'δ': { t: R`\delta`, n: 'surcoût (overhead)', r: "temps perdu en synchronisations et communications ; toujours ≥ 0." },
      'lg': { t: R`\lg`, n: 'logarithme en base 2', r: "$\\lg p$ : nombre de fois qu'on peut diviser $p$ par 2." },
      '⌈': { t: R`\lceil`, n: 'arrondi supérieur', r: "$\\lceil x\\rceil$ : plus petit entier $\\ge x$." },
      '⌉': { t: R`\rceil`, n: 'arrondi supérieur', r: "fin de $\\lceil\\cdot\\rceil$." },
      'mod': { t: R`\bmod`, n: 'modulo', r: "$k\\bmod p$ : reste de la division entière." },
      'R|max': { t: R`R_{max}`, n: 'performance mesurée (LINPACK)', r: "mesurée sur le benchmark." },
      'R|peak': { t: R`R_{peak}`, n: 'performance théorique', r: "somme des puissances de crête." },
      'id': { t: R`\texttt{id}`, n: 'rang du processus', r: "numéro entre 0 et $p-1$." },
      '≤': { t: R`\le`, n: 'inférieur ou égal', r: "majoration : « au plus »." },
      '≲': { t: R`\lesssim`, n: 'inférieur ou environ égal', r: "majoration approximative." },
      '→': { t: R`\to`, n: 'envoyé vers / tend vers', r: "" },
      '⟶': { t: R`\longrightarrow`, n: 'attribué à', r: "la tâche est assignée au processus." },
      '∞': { t: R`\infty`, n: 'infini', r: "nombre illimité de processeurs." },
      '∑': { t: R`\sum`, n: 'somme', r: "additionne les termes pour $i=1..n$." },
      '⋁': { t: R`\bigvee`, n: 'supremum / maximum', r: "" },
    },
    ch: {
      '2': {
        'n': { t: 'n', n: "nombre d'unités de calcul", r: "processeurs / cœurs utilisés (dans $\\mathrm{Acc}(n)$, Amdahl, Gustafson)." },
        's': { t: 's', n: 'fraction séquentielle (Amdahl)', r: "$s\\in[0,1]$ : part du temps séquentiel incompressible ; plafond $1/s$." },
        's|′': { t: "s'", n: 'fraction séquentielle du temps parallèle', r: "variable de la loi de Gustafson." },
        'T|s': { t: 'T_s', n: 'temps de la partie séquentielle', r: "$T_s=s\\,T_A$." },
        'T|p': { t: 'T_p', n: 'temps de la partie parallélisable', r: "$T_p=(1-s)\\,T_A$ (dans la preuve d'Amdahl)." },
        'T|A': { t: 'T_A', n: 'temps séquentiel total', r: "$T_A=T_s+T_p$." },
        'T|B': { t: 'T_B', n: 'temps parallèle', r: "$T_B(n)=T_s+T_p/n+\\delta$." }
      },
      '3': {
        'N': { t: 'N', n: "nombre d'opérations", r: "travail total." },
        'T|p': { t: 'T_p', n: 'temps sur p processeurs', r: "dans le théorème de Brent." },
        'T|par': { t: 'T_{par}', n: 'temps parallèle (profondeur)', r: "avec autant de processeurs que voulu." },
        'p': { t: 'p', n: 'nombre de processeurs réels', r: "disponibles pour l'exécution." }
      },
      '4': {
        'n': { t: 'n', n: 'nombre de valeurs à additionner', r: "taille du problème de réduction." },
        'p': { t: 'p', n: 'nombre de processeurs', r: "$n/p$ valeurs par processeur." },
        'T': { t: 'T', n: 'temps total', r: "$T(n,p)$ : durée de la réduction." }
      }
    }
  });
})();
