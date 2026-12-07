/* QCM d'auto-évaluation : une série de questions par cours, corrigée tout de suite avec explication et lien vers la section à revoir.
   Place dans une page :  <div class="qcm" data-course="0701"></div>
   Chaque question : { q: énoncé, c: [4 choix], a: indice de la bonne réponse, why: explication, ref: texte (ou partie) d'un titre à revoir }.
   Le meilleur score est mémorisé dans le navigateur (clé  qcm:<cours>). */
(function () {
  const R = String.raw;
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const DATA = {};

  /* ============================================================ CHPS0701 */
  DATA['0701'] = [
    { q: R`Un programme séquentiel met $120$ s. Sur $8$ cœurs il met $20$ s. Quelle est l'**efficacité** ?`,
      c: [R`$75\ \%$`, R`$6\ \%$`, R`$600\ \%$`, R`$17\ \%$`], a: 0,
      why: R`Accélération $=T_{seq}/T_{par}=120/20=6$ ; efficacité $=\mathrm{Acc}/n=6/8=0{,}75$. Le « $17\ \%$ » est $20/120$ : un rapport de temps, pas une efficacité.`, ref: "Performance d'un algorithme" },
    { q: R`Une fraction $s=0{,}1$ du programme est **séquentielle**. Quelle accélération maximale peut-on espérer, **quel que soit** le nombre de processeurs ?`,
      c: [R`$10$`, R`$90$`, R`$100$`, R`Aucune limite`], a: 0,
      why: R`Loi d'Amdahl : $\mathrm{Acc}(n)\le \dfrac{1}{s+\frac{1-s}{n}}\le\dfrac1s=\dfrac1{0{,}1}=10$. La partie séquentielle ne disparaît jamais.`, ref: "Loi d'Amdahl" },
    { q: R`Avec $s=0{,}2$ (fraction séquentielle) et $n=4$ processeurs, que donne la loi d'Amdahl ?`,
      c: [R`$2{,}5$`, R`$3{,}2$`, R`$4$`, R`$5$`], a: 0,
      why: R`$\dfrac{1}{0{,}2+\frac{0{,}8}{4}}=\dfrac1{0{,}4}=2{,}5$. Le $5$ est la limite $1/s$ (quand $n\to\infty$), pas la valeur pour $n=4$.`, ref: "Loi d'Amdahl" },
    { q: R`Quelle loi suppose que la **taille du problème augmente avec le nombre de processeurs** (passage à l'échelle « faible ») ?`,
      c: [R`Amdahl`, R`Gustafson`, R`Brent`, R`Flynn`], a: 1,
      why: R`Gustafson : $\mathrm{Acc}(n)=n-s'(n-1)$. En agrandissant le problème, la part séquentielle pèse de moins en moins. Amdahl, au contraire, garde le problème **fixe**.`, ref: "Passage à l'échelle" },
    { q: R`Une unité applique la **même instruction** à **plusieurs données** en même temps (instructions vectorielles, GPU). Quelle catégorie de la taxonomie de Flynn ?`,
      c: [R`SISD`, R`SIMD`, R`MISD`, R`MIMD`], a: 1,
      why: R`**S**ingle **I**nstruction, **M**ultiple **D**ata : une seule instruction, plusieurs données. MIMD = plusieurs instructions sur plusieurs données (cluster, multi-cœur).`, ref: "taxonomie de Flynn" },
    { q: R`Dans une boucle §#pragma omp parallel for§ qui exécute §somme += a[i];§ avec §somme§ **partagée**, que se passe-t-il ?`,
      c: [R`Rien : OpenMP protège toujours les variables partagées`, R`Course aux données (race condition) : il faut ajouter §reduction(+:somme)§`, R`Interblocage (deadlock) : il faut une barrière`, R`Le programme est juste mais un peu plus lent`], a: 1,
      why: R`Plusieurs threads lisent et écrivent §somme§ en même temps : des additions sont perdues. La clause §reduction(+:somme)§ donne à chaque thread une copie privée, combinée à la fin.`, ref: "Concurrence d'accès" },
    { q: R`Pour appeler §MPI_Reduce§ (communication **collective**), qui doit exécuter l'appel ?`,
      c: [R`Seulement le processus racine`, R`Tous les processus du communicateur`, R`Les processus de rang pair`, R`Un seul processus, au choix`], a: 1,
      why: R`Une collective est un rendez-vous : **tous** les processus du communicateur doivent l'appeler, avec des arguments cohérents. Sinon le programme se bloque.`, ref: "Communications collectives" },
    { q: R`Deux processus font chacun §MPI_Recv§ **puis** §MPI_Send§ vers l'autre. Que se passe-t-il, et comment corriger ?`,
      c: [R`Interblocage : chacun attend l'autre. Casser la symétrie (l'un envoie d'abord) ou utiliser §MPI_Sendrecv§`, R`Rien de grave : MPI réordonne les messages`, R`Perte de données : ajouter des threads OpenMP`, R`Il suffit de changer le tag`], a: 0,
      why: R`Les deux sont bloqués dans le §Recv§ en attendant un message que l'autre n'enverra jamais : deadlock. On casse la symétrie, ou on utilise §MPI_Sendrecv§.`, ref: "Communications point-à-point" },
    { q: R`On combine $p=8$ sommes partielles avec un arbre binaire (réduction parallèle). Quelle est la **hauteur de l'arbre**, c'est-à-dire le nombre d'étapes de communication ?`,
      c: [R`$3$`, R`$8$`, R`$7$`, R`$128$`], a: 0,
      why: R`Hauteur $=\lceil\lg p\rceil=\lceil\lg 8\rceil=3$ : à chaque étape, le nombre de sommes restantes est divisé par $2$ ($8\to4\to2\to1$).`, ref: "Étude de cas : réduction" },
    { q: R`Un algorithme fait $N=1000$ opérations avec une profondeur $T_{par}=10$ (autant de processeurs qu'on veut). Que donne le théorème de **Brent** sur $p=10$ processeurs réels ?`,
      c: [R`$T_p\lesssim110$`, R`$T_p\lesssim100$`, R`$T_p\lesssim10$`, R`$T_p\lesssim1010$`], a: 0,
      why: R`$T_p\lesssim\dfrac Np+T_{par}=\dfrac{1000}{10}+10=110$. On répartit les $N$ opérations **et** on garde la profondeur qu'on ne peut pas éviter.`, ref: "Granularité et théorème de Brent" },
    { q: R`Allocation **cyclique** de $20$ tâches sur $p=4$ processus (tâche $k\to$ processus $k \bmod p$). À quel processus va la tâche $10$ ?`,
      c: [R`$2$`, R`$1$`, R`$3$`, R`$0$`], a: 0,
      why: R`$10 \bmod 4=2$ (car $10=2\times4+2$). L'allocation cyclique équilibre la charge quand le coût des tâches varie.`, ref: "Étude de cas : réduction" },
    { q: R`Sur l'hypercube $H_d$ ($n=2^d$ nœuds), en combien d'étapes de communication chaque nœud obtient-il le produit de **toutes** les valeurs ?`,
      c: [R`$d=\log_2n$ (échange avec le voisin de chaque dimension)`, R`$n-1$`, R`$n/2$`, R`$2^d$`], a: 0,
      why: R`À l'étape $k$, chaque nœud échange avec son voisin selon la dimension $k$ (id XOR $2^k$) : la taille du sous-cube déjà combiné double à chaque étape ; au bout de $d$ étapes c'est tout l'hypercube.`, ref: "Annales : le DST de janvier 2026" },
    { q: R`Dijkstra parallèle (MPI) : comment trouver, en une seule opération collective, le sommet non couvert de distance minimale **et** son indice ?`,
      c: [R`§MPI_Allreduce§ avec §MPI_MINLOC§ sur des paires (valeur, indice) de type §MPI_2INT§`, R`§MPI_Bcast§ de la distance minimale locale`, R`§MPI_Gather§ puis un tri sur le processus 0`, R`§MPI_Scatter§ du tableau §dist§`], a: 0,
      why: R`Chaque processus calcule son minimum local (valeur, indice global) ; la réduction §MPI_MINLOC§ renvoie la paire de plus petite valeur à **tous** les processus : ils connaissent le pivot.`, ref: "Annales : le DST de janvier 2026" },
    { q: R`Pourquoi la décomposition de la matrice d'adjacence **par colonnes** est-elle préférable pour Dijkstra parallèle ?`,
      c: [R`Chaque processus a déjà §mat[pivot][j]§ pour ses colonnes : il suffit de diffuser §dist[pivot]§ (1 valeur)`, R`Elle utilise moins de mémoire`, R`Elle supprime la dépendance entre itérations`, R`Elle évite d'utiliser §MPI_Allreduce§`], a: 0,
      why: R`Avec des blocs de lignes, la ligne du pivot appartient à un seul processus qui devrait la diffuser ($n$ valeurs) à chaque itération.`, ref: "Annales : le DST de janvier 2026" },
    { q: R`Pour ne paralléliser la boucle que si §n > 10000§ et accumuler une somme, on écrit…`,
      c: [R`§#pragma omp parallel for reduction(+:somme) if(n > 10000)§`, R`§#pragma omp parallel for private(somme) if(n > 10000)§`, R`§#pragma omp parallel for shared(somme) if(n > 10000)§`, R`§#pragma omp parallel for reduction(*:somme) if(n > 10000)§`], a: 0,
      why: R`§reduction(+:somme)§ crée une copie privée par thread (initialisée à 0) et additionne les copies à la fin ; §if§ rend la région parallèle seulement quand la condition est vraie. Compilation : §gcc -fopenmp§ ; exécution : §OMP_NUM_THREADS=20 ./moyenne 1000000§.`, ref: "Annales : le DST de janvier 2026" },
    { q: R`Simuler l'anneau $A_6$ sur l'arbre $A$ à 6 nœuds : pourquoi chaque arête de l'arbre est-elle empruntée au moins **deux** fois ?`,
      c: [R`Retirer l'arête coupe l'arbre en deux morceaux ; l'anneau est un cycle et doit traverser la coupure à l'aller et au retour`, R`Parce que l'arbre a deux fois moins de nœuds`, R`Parce que la dilatation vaut 2`, R`Parce que l'anneau a 6 nœuds`], a: 0,
      why: R`Un cycle ne peut pas traverser une coupure une seule fois : somme des congestions $\ge2\times5=10$, congestion moyenne $\ge2$ par arête de l'arbre. La simulation proposée l'atteint (chaque arête utilisée exactement deux fois).`, ref: "Annales : le DST de janvier 2026" }
  ];

  /* ============================================================ CHPS0703 */
  DATA['0703'] = [
    { q: R`Une image numérique en niveaux de gris de $3$ lignes et $4$ colonnes s'identifie à un vecteur de $\mathbb R^n$. Que vaut $n$ ?`,
      c: [R`$12$`, R`$7$`, R`$3$`, R`$4$`], a: 0,
      why: R`$n=3\times4=12$ pixels : une image est un vecteur dont chaque composante est un pixel (valeur d'un pixel = une coordonnée).`, ref: "Modélisation algébrique" },
    { q: R`On lisse $I=(0,0,1,2,1,0,0)$ par le masque $\frac14(1,2,1)$. Que vaut $(N*I)$ au pixel d'indice $3$ (le $2$) ?`,
      c: [R`$1{,}5$`, R`$2$`, R`$1$`, R`$0{,}25$`], a: 0,
      why: R`$\dfrac{I(2)+2I(3)+I(4)}4=\dfrac{1+4+1}4=1{,}5$ : le pic est écrasé, l'image est étalée (filtre passe-bas).`, ref: "Convolution" },
    { q: R`Quelle opération supprime les **petites taches isolées** sans modifier la taille des grands objets ?`,
      c: [R`L'ouverture (érosion puis dilatation)`, R`La fermeture (dilatation puis érosion)`, R`La dilatation seule`, R`Le négatif`], a: 0,
      why: R`L'érosion efface ce qui est plus petit que l'élément structurant ; la dilatation redonne ensuite leur taille aux objets restants.`, ref: "Morphologie binaire" },
    { q: R`Quelle propriété vérifie la **fermeture** $\varphi=\varepsilon\circ\delta$ ?`,
      c: [R`Extensive ($X\subseteq\varphi(X)$) et idempotente`, R`Anti-extensive ($\varphi(X)\subseteq X$)`, R`Linéaire`, R`Elle n'est pas croissante`], a: 0,
      why: R`La fermeture ajoute (comble les trous) : $X\subseteq\varphi(X)$, et la refaire ne change plus rien ($\varphi\varphi=\varphi$). C'est l'**ouverture** qui est anti-extensive.`, ref: "Cadre algébrique" },
    { q: R`Pour que le théorème de Jordan reste vrai en 2D (un objet fermé sépare « intérieur » et « extérieur »), quelles adjacences faut-il choisir pour l'objet et le fond ?`,
      c: [R`$(4,8)$ ou $(8,4)$`, R`$(4,4)$`, R`$(8,8)$`, R`Peu importe`], a: 0,
      why: R`Il faut des adjacences **duales** : $4$ pour l'un, $8$ pour l'autre. Avec $(4,4)$ ou $(8,8)$ on obtient des paradoxes (une diagonale qui sépare… ou pas).`, ref: "Théorème de Jordan" },
    { q: R`Deux pixels d'objet voisins **en diagonale** (et aucun autre). Combien de composantes connexes en $4$-adjacence ?`,
      c: [R`$2$`, R`$1$`, R`$0$`, R`$4$`], a: 0,
      why: R`En $4$-adjacence, la diagonale ne relie pas : $2$ composantes. En $8$-adjacence elles sont voisines : $1$ composante.`, ref: "Topologie discrète" },
    { q: R`Dans quel cas la **convolution** $\sum_y N(y)I(x-y)$ coïncide-t-elle avec la **corrélation** $\sum_y N(y)I(x+y)$ ?`,
      c: [R`Quand le noyau $N$ est pair (symétrique)`, R`Toujours`, R`Jamais`, R`Quand l'image est binaire`], a: 0,
      why: R`Le signe $-$ de la convolution retourne le noyau. Si $N(-y)=N(y)$ ce retournement ne change rien. Pour Sobel (impair), les deux diffèrent d'un signe.`, ref: "Convolution" },
    { q: R`Une image isotrope de $24\,000\,000$ pixels représente un rectangle de $3\ \text{km}\times2\ \text{km}$. Quelle est sa taille et la résolution des pixels ?`,
      c: [R`$6000\times4000$ pixels ; $0{,}5$ m par pixel`, R`$4000\times6000$ pixels ; $2$ m par pixel`, R`$5000\times4800$ pixels ; $0{,}5$ m par pixel`, R`$6000\times4000$ pixels ; $5$ m par pixel`], a: 0,
      why: R`Pixels carrés : $w:h=3:2$ et $wh=24\cdot10^6$ donnent $h=4000$, $w=6000$ ; résolution $3000\ \text{m}/6000=0{,}5$ m.`, ref: "Examen de 2024" },
    { q: R`Quatre bandes de dynamique $0$ à $65\,535$, $24\,000\,000$ pixels, fichier non compressé : combien de Mo ?`,
      c: [R`$192$ Mo`, R`$96$ Mo`, R`$48$ Mo`, R`$24$ Mo`], a: 0,
      why: R`$65\,535=2^{16}-1$ : 16 bits $=2$ octets par bande, donc $4\times2=8$ octets par pixel et $24\cdot10^6\times8=192\cdot10^6$ octets.`, ref: "Examen de 2024" },
    { q: R`Le noyau $\begin{pmatrix}1&3&1\\3&9&3\\1&3&1\end{pmatrix}$ est-il séparable ?`,
      c: [R`Oui : $H=h_1h_2^T$ avec $h_1=(1,3,1)^T$ et $h_2=(1,3,1)$`, R`Non : ses lignes ne sont pas proportionnelles`, R`Oui, mais seulement si on le normalise`, R`Non : un noyau $3\times3$ n'est jamais séparable`], a: 0,
      why: R`La ligne 2 vaut $3\times$ la ligne 1 et la ligne 3 la ligne 1 : $H=h_1h_2^T$. Le filtrage coûte $2\times3$ multiplications par pixel au lieu de $9$ (matrice $T\otimes T$).`, ref: "L'examen final" },
    { q: R`Combien de points $q\in\mathbb Z^n$ vérifient $\ell_1(p-q)\le1$, et combien $\ell_\infty(p-q)\le1$ ?`,
      c: [R`$2n+1$ et $3^n$`, R`$2n$ et $2^n$`, R`$n+1$ et $3n$`, R`$2n+1$ et $2^n+1$`], a: 0,
      why: R`$\ell_1\le1$ : le point et ses $2n$ voisins (4-connexité en 2D, 6 en 3D) ; $\ell_\infty\le1$ : chaque coordonnée dans $\{-1,0,1\}$ (8-connexité en 2D, 26 en 3D).`, ref: "L'examen final" },
    { q: R`Si le filtre $F$ est **antiextensif** ($F(I)\le I$), la suite $F^k(I)$…`,
      c: [R`est décroissante et minorée, donc converge ; $F^\infty$ n'est pas toujours explicite`, R`diverge vers $-\infty$`, R`est constante dès $k=1$`, R`converge vers la moyenne de $I$`], a: 0,
      why: R`$F^{k+1}(I)\le F^k(I)$ pixel par pixel, avec des valeurs $\ge0$ : suite décroissante minorée, donc convergente. Si de plus $F$ est idempotent (ouverture), $F^\infty=F$.`, ref: "L'examen final" }
  ];

  /* ============================================================ CHPS0704 */
  DATA['0704'] = [
    { q: R`Mesures : $1{,}86;\ 1{,}68;\ 1{,}58;\ 1{,}69;\ 1{,}55;\ 1{,}47;\ 1{,}84;\ 1{,}89;\ 1{,}76;\ 1{,}67$ ($n=10$, $\bar x=1{,}699$, $S_{n-1}=0{,}1399$). Variance **inconnue**, loi normale. IC à $95\ \%$ de la moyenne ?`,
      c: [R`$[1{,}60\ ;\ 1{,}80]$`, R`$[1{,}61\ ;\ 1{,}79]$`, R`$[1{,}45\ ;\ 1{,}95]$`, R`$[1{,}70\ ;\ 1{,}76]$`], a: 0,
      why: R`Variance inconnue : quantile de **Student** $t_{9;0{,}975}=2{,}262$. Demi-largeur $=2{,}262\times0{,}1399/\sqrt{10}=0{,}100$. Le $[1{,}61;1{,}79]$ vient de l'erreur classique : utiliser $1{,}96$ (loi normale) à la place de Student.`, ref: "Exemples du cours" },
    { q: R`L'**erreur quadratique moyenne** d'un estimateur $T$ de $\theta$ se décompose en…`,
      c: [R`$R(T)=\mathrm{Var}(T)+b(T)^2$`, R`$R(T)=\mathrm{Var}(T)+b(T)$`, R`$R(T)=\mathrm{Var}(T)\times b(T)^2$`, R`$R(T)=b(T)^2$`], a: 0,
      why: R`$R(T)=\mathbb E[(T-\theta)^2]=\mathrm{Var}(T)+b(T)^2$ : dispersion + biais **au carré**. Un estimateur sans biais a $R(T)=\mathrm{Var}(T)$.`, ref: "Qualité d'un estimateur" },
    { q: R`$X_1,\dots,X_5$ i.i.d. de variance $\sigma^2$. Que vaut $\mathbb E(S_n^2)$ pour $S_n^2=\frac1n\sum(X_i-\bar X_n)^2$ ?`,
      c: [R`$\frac45\,\sigma^2$`, R`$\sigma^2$`, R`$\frac54\,\sigma^2$`, R`$\frac{\sigma^2}5$`], a: 0,
      why: R`$\mathbb E(S_n^2)=\frac{n-1}{n}\sigma^2$ : $S_n^2$ **sous-estime** $\sigma^2$. On corrige par $\frac{n}{n-1}$ : $S_{n-1}^2$ est sans biais.`, ref: "Estimer la variance" },
    { q: R`On observe $7$ succès sur $20$ essais indépendants de Bernoulli. Quel est l'**estimateur du maximum de vraisemblance** de $p$ ?`,
      c: [R`$0{,}35$`, R`$0{,}7$`, R`$0{,}2$`, R`$7$`], a: 0,
      why: R`Pour Bernoulli, $\hat p_n=\frac1n\sum X_i=\bar X_n=7/20=0{,}35$ : la proportion observée.`, ref: "Exemple 1" },
    { q: R`Loi exponentielle de densité $\lambda e^{-\lambda x}$, moyenne observée $\bar x=4$. EMV de $\lambda$ ?`,
      c: [R`$0{,}25$`, R`$4$`, R`$16$`, R`$0{,}5$`], a: 0,
      why: R`$\ell_\lambda=n\ln\lambda-\lambda\sum X_i\Rightarrow\hat\lambda=1/\bar X_n=1/4=0{,}25$ (même résultat que les moments).`, ref: "Exemple 3" },
    { q: R`Sondage sur une proportion : marge d'erreur $m=0{,}03$, niveau $95\ \%$ ($z_{\alpha/2}=1{,}96$), pas d'idée de $p$ (pire cas $\hat p=1/2$). Taille d'échantillon minimale ?`,
      c: [R`$1068$`, R`$385$`, R`$2135$`, R`$96$`], a: 0,
      why: R`$n\ge\dfrac{z^2\,\hat p(1-\hat p)}{m^2}=\dfrac{1{,}96^2\times0{,}25}{0{,}03^2}\approx1067{,}1$, donc $1068$. (Le $385$ correspondrait à $m=0{,}05$.)`, ref: "Exemples du cours" },
    { q: R`Test avec $\alpha=0{,}05$ : la p-value vaut $0{,}03$. Décision ?`,
      c: [R`On rejette $H_0$ au niveau $5\ \%$ (mais pas au niveau $1\ \%$)`, R`On accepte $H_0$ car $0{,}03<0{,}05$`, R`On rejette $H_0$ au niveau $1\ \%$`, R`On ne peut rien conclure`], a: 0,
      why: R`Règle : p-value $<\alpha\Rightarrow$ on **rejette** $H_0$. $0{,}03<0{,}05$ : rejet à $5\ \%$ ; $0{,}03>0{,}01$ : pas de rejet à $1\ \%$.`, ref: "La p-value" },
    { q: R`Le risque de **première espèce** $\alpha$ est…`,
      c: [R`$P(\text{rejeter }H_0\mid H_0\text{ vraie})$`, R`$P(\text{accepter }H_0\mid H_0\text{ fausse})$`, R`$P(H_0\text{ vraie})$`, R`$1-\text{p-value}$`], a: 0,
      why: R`$\alpha$ = probabilité de **rejeter à tort** $H_0$ (fausse alarme). Le risque $\beta=P(\text{accepter }H_0\mid H_0\text{ fausse})$ est le risque de seconde espèce.`, ref: "Les deux erreurs" },
    { q: R`Que signifie « intervalle de confiance à $95\ \%$ » ?`,
      c: [R`La procédure fournit un intervalle contenant le vrai paramètre pour $95\ \%$ des échantillons possibles`, R`Il y a $95\ \%$ de chances que le paramètre soit dans CET intervalle`, R`$95\ \%$ des observations tombent dans l'intervalle`, R`Le paramètre est égal à $95\ \%$ du centre`], a: 0,
      why: R`Le paramètre est **fixe** ; l'intervalle est **aléatoire** (il dépend de l'échantillon). Une fois calculé, il contient le paramètre ou non ; le « $95\ \%$ » décrit la fiabilité de la méthode.`, ref: "Intervalles de confiance" },
    { q: R`Pour **diviser par 2** la largeur d'un IC de moyenne (même niveau, même $\sigma$), il faut multiplier la taille de l'échantillon par…`,
      c: [R`$4$`, R`$2$`, R`$\sqrt2$`, R`$8$`], a: 0,
      why: R`La largeur est proportionnelle à $1/\sqrt n$ : diviser par $2$ demande $\sqrt n$ multiplié par $2$, donc $n$ multiplié par $4$.`, ref: "Tableau de bord" },
    { q: R`Test de normalité de **Shapiro–Wilk** : $H_0$ = « les données sont normales ». La p-value vaut $0{,}01$ ($\alpha=0{,}05$). Conclusion ?`,
      c: [R`On rejette la normalité`, R`On conclut que les données sont normales`, R`$W$ est trop petit pour conclure`, R`Il faut un autre test avant de décider`], a: 0,
      why: R`p-value $<\alpha$ : on rejette $H_0$, c'est-à-dire la normalité. À l'inverse, une grande p-value ne **prouve** pas la normalité : elle ne la contredit pas.`, ref: "Tester la normalité" },
    { q: R`Pour atteindre une marge d'erreur $E$ donnée, la taille d'échantillon calculée vaut $81{,}87$. On prend…`,
      c: [R`$n=82$ (toujours arrondir au supérieur)`, R`$n=81$`, R`$n=81{,}87$`, R`$n=80$`], a: 0,
      why: R`Une taille d'échantillon est un entier, et il faut que la marge soit **au plus** $E$ : on arrondit au supérieur.`, ref: "Quelle taille d'échantillon" },
    { q: R`On veut **diviser par 3** la marge d'erreur d'un intervalle de confiance. Par combien multiplier $n$ ?`,
      c: [R`$9$`, R`$3$`, R`$6$`, R`$\sqrt3$`], a: 0,
      why: R`La marge est proportionnelle à $1/\sqrt n$ : diviser $E$ par $k$ demande de multiplier $n$ par $k^2$ ($k=3$ : $9$).`, ref: "Quelle taille d'échantillon" },
    { q: R`Capture-recapture : $M=200$ marqués, IC de $p$ égal à $[0{,}396;0{,}484]$. Quel est l'IC de la population $N=M/p$ ?`,
      c: [R`$[\frac{200}{0{,}484};\frac{200}{0{,}396}]\approx[414;505]$`, R`$[\frac{200}{0{,}396};\frac{200}{0{,}484}]$`, R`$[200\times0{,}396;200\times0{,}484]$`, R`$[0{,}396;0{,}484]$`], a: 0,
      why: R`$N=M/p$ est décroissante en $p$ : les bornes s'inversent ($p_{\sup}$ donne $N_{\inf}$).`, ref: "Capture-recapture" },
    { q: R`Dans une ANOVA à un facteur avec $k=3$ groupes et $N=15$ observations, les degrés de liberté inter et intra valent…`,
      c: [R`$2$ et $12$`, R`$3$ et $15$`, R`$2$ et $14$`, R`$3$ et $12$`], a: 0,
      why: R`$\mathrm{df}_{\text{inter}}=k-1=2$, $\mathrm{df}_{\text{intra}}=N-k=12$ ($\mathrm{df}_{\text{tot}}=N-1=14$). On compare $F$ à $F_{0{,}95}(2,12)\approx3{,}89$.`, ref: "ANOVA : comparer trois groupes ou plus" },
    { q: R`On veut démontrer qu'« au moins $80\,\%$ des clients sont satisfaits ». Comment poser les hypothèses ?`,
      c: [R`$H_0:p\le0{,}80$ contre $H_1:p>0{,}80$ (unilatéral droit)`, R`$H_0:p>0{,}80$ contre $H_1:p\le0{,}80$`, R`$H_0:p=0{,}80$ contre $H_1:p\neq0{,}80$`, R`$H_0:p\ge0{,}80$ contre $H_1:p<0{,}80$`], a: 0,
      why: R`Ce qu'on veut **établir** se met en $H_1$ ; on ne rejette $H_0$ que si les données le justifient. Test unilatéral : seuil $z_\alpha$ ($1{,}645$ à $5\,\%$), pas $z_{\alpha/2}$.`, ref: "Annales : le DST blanc" }
  ];

  /* ============================================================ CHPS0706 */
  DATA['0706'] = [
    { q: R`Quelle est la **qualité** $Q_T=\frac{\sqrt3}{6}\,\frac{h_T}{r_T}$ d'un triangle **équilatéral** ?`,
      c: [R`$1$`, R`$\frac{\sqrt3}6$`, R`$0$`, R`$2$`], a: 0,
      why: R`Pour l'équilatéral de côté $h$, le rayon inscrit est $r=\frac{h}{2\sqrt3}$, donc $Q=\frac{\sqrt3}6\cdot2\sqrt3=1$ : la meilleure valeur possible. Plus $Q$ est grand, plus le triangle est « aplati ».`, ref: "Pas et qualité d'un triangle" },
    { q: R`Un maillage P1 a $25$ sommets, $32$ triangles et $56$ arêtes. Quelle est la taille de la matrice $A$ du système ?`,
      c: [R`$25\times25$`, R`$32\times32$`, R`$56\times56$`, R`$16\times16$`], a: 0,
      why: R`En P1 les degrés de liberté sont les **valeurs aux sommets** : une inconnue par sommet, donc $N\times N$ avec $N=25$.`, ref: "Le problème complet" },
    { q: R`La fonction chapeau $\psi_I$ (P1)…`,
      c: [R`vaut $1$ au sommet $M_I$ et $0$ aux autres sommets, affine sur chaque triangle`, R`vaut $1$ sur tout le maillage`, R`vaut $0$ au sommet $M_I$`, R`est constante sur chaque triangle`], a: 0,
      why: R`$\psi_I(M_J)=\delta_{IJ}$ et $\psi_I$ est affine sur chaque triangle. Une fonction de $V_h$ s'écrit $v_h=\sum_I v_h(M_I)\,\psi_I$.`, ref: "Le problème complet" },
    { q: R`La formulation variationnelle de $-\Delta u=f$ s'obtient en multipliant par $v$ et en utilisant la formule de **Green**. Par quoi remplace-t-on $-\int_\Omega\Delta u\,v$ ?`,
      c: [R`$\int_\Omega\nabla u\cdot\nabla v-\int_{\partial\Omega}\partial_nu\,v$`, R`$\int_\Omega\nabla u\cdot\nabla v+\int_{\partial\Omega}\partial_nu\,v$`, R`$\int_\Omega\Delta u\,\Delta v$`, R`$\int_\Omega u\,v$`], a: 0,
      why: R`Intégration par parties : $-\int\Delta u\,v=\int\nabla u\cdot\nabla v-\int_{\partial\Omega}\partial_nu\,v$. Le terme de bord porte les conditions aux limites (Neumann, Robin).`, ref: "Formules à savoir démontrer" },
    { q: R`On impose une condition de Dirichlet par **pénalisation** avec $\alpha=10^8$. Que fait ce grand coefficient ?`,
      c: [R`Il force $u_h\approx u_D$ au bord (le terme $\alpha\int(u-u_D)v$ domine)`, R`Il annule la solution au bord`, R`Il supprime les nœuds du bord du système`, R`Il change l'ordre de convergence en $h^8$`], a: 0,
      why: R`Un très grand $\alpha$ rend le terme de bord prépondérant : l'équation de bord impose $u_h-u_D\approx0$ (Robin avec $\alpha$ énorme $\approx$ Dirichlet). La matrice reste de même taille.`, ref: "Cas limites" },
    { q: R`Le **pas** $h$ d'un maillage est…`,
      c: [R`la plus grande arête de tous les triangles : $h=\max_Th_T$`, R`la longueur moyenne des arêtes`, R`l'aire du plus grand triangle`, R`le nombre de sommets`], a: 0,
      why: R`$h_T$ est la plus grande arête du triangle $T$ et $h=\max_Th_T$ : un seul grand triangle suffit à dégrader le pas. Raffiner en coupant chaque côté en deux divise $h$ par $2$.`, ref: "Pas et qualité d'un triangle" },
    { q: R`Sur une barre $]0,L[$, en $x=0$, quelle est la normale sortante et que vaut le **flux sortant** $-\kappa\,\partial_nu$ ?`,
      c: [R`$n=-1$ et flux sortant $=+\kappa\,u'(0)$`, R`$n=+1$ et flux sortant $=-\kappa\,u'(0)$`, R`$n=-1$ et flux sortant $=-\kappa\,u'(0)$`, R`$n=+1$ et flux sortant $=+\kappa\,u'(0)$`], a: 0,
      why: R`La normale **sortante** en $x=0$ pointe vers la gauche : $n=-1$, donc $\partial_nu=-u'(0)$ et $-\kappa\partial_nu=+\kappa u'(0)$. En $x=L$ : $n=+1$ et flux sortant $=-\kappa u'(L)$. Même flux physique, deux signes selon le bout.`, ref: "La normale sortante et le flux sortant" },
    { q: R`La condition de **Dirichlet** $u=u_D$ est dite *essentielle*. Qu'est-ce que ça signifie ?`,
      c: [R`Elle est imposée dans l'espace de l'inconnue ($u\in V_g$, tests dans $V_0$) et n'apparaît pas dans $a$ ni $L$`, R`Elle apparaît automatiquement dans le terme de bord de la formulation variationnelle`, R`Elle est la seule à rendre la matrice inversible`, R`Elle ne sert que pour les problèmes 1D`], a: 0,
      why: R`Sur $\Gamma_D$ le flux $\kappa\partial_nu$ est **inconnu** : on ne peut pas le remplacer. On impose donc $u$ dans l'espace et on prend $v=0$ sur $\Gamma_D$ pour annuler le terme de bord. Neumann et Robin, eux, sont **naturelles** (elles entrent toutes seules).`, ref: "Dirichlet : on impose la valeur" },
    { q: R`Pourquoi choisit-on des fonctions test **nulles sur $\Gamma_D$** ($v\in V_0$) ?`,
      c: [R`Pour que le terme de bord $\int_{\Gamma_D}\kappa\,\partial_nu\,v$, dont le flux est inconnu, disparaisse`, R`Pour que la solution soit nulle au bord`, R`Pour que la matrice soit symétrique`, R`Parce que $u_D=0$ toujours`], a: 0,
      why: R`Sur $\Gamma_D$ on connaît $u$ mais pas le flux $-\kappa\partial_nu$. Avec $v=0$ sur $\Gamma_D$ l'intégrale $\int_{\Gamma_D}\kappa\partial_nu\,v$ vaut $0$ : on n'a pas besoin du flux. La solution, elle, vaut $u_D$ (pas $0$) : seules les fonctions **test** sont nulles.`, ref: "Dirichlet : on impose la valeur" },
    { q: R`Avec la condition de **Neumann** $-\kappa\,\partial_nu=g$ sur $\Gamma_N$, quel terme apparaît dans $L(v)$ ?`,
      c: [R`$-\int_{\Gamma_N}g\,v\,dS$`, R`$+\int_{\Gamma_N}g\,v\,dS$`, R`$\int_{\Gamma_N}g\,u\,v\,dS$, dans $a(u,v)$`, R`Aucun terme : Neumann ne s'écrit jamais dans la formulation`], a: 0,
      why: R`Green laisse $+\int_{\Gamma_N}(-\kappa\partial_nu)\,v=+\int_{\Gamma_N}g\,v$ à gauche ; en le passant à droite : $-\int_{\Gamma_N}gv$ dans $L$. Sens physique : $g>0$ (la chaleur sort) agit comme un puits. Si $g=0$, aucun terme.`, ref: "Neumann : on impose le flux" },
    { q: R`Un problème avec **Neumann sur tout le bord** : $-\mathrm{div}(\kappa\nabla u)=f$ et $-\kappa\partial_nu=g$ sur $\partial\Omega$. Que faut-il vérifier, et que peut-on dire de la solution ?`,
      c: [R`$\int_\Omega f=\int_{\partial\Omega}g$ ; la solution est unique **à une constante près**`, R`Rien ; la solution est toujours unique`, R`$\int_\Omega f=0$ ; la solution est unique`, R`$g=0$ obligatoirement ; la solution est unique`], a: 0,
      why: R`Avec $v=1$ dans la formulation : $a(u,1)=0$, donc $L(1)=\int f-\int g=0$ : la chaleur produite doit sortir. Si $u$ convient, $u+c$ aussi ; en matrice $\mathbb K\mathbf1=0$ : $\mathbb K$ est singulière.`, ref: "Neumann : on impose le flux" },
    { q: R`Où la condition de **Robin** $-\kappa\partial_nu=\alpha(u-u_E)$ entre-t-elle dans la formulation variationnelle ?`,
      c: [R`$\int_{\Gamma_R}\alpha\,u\,v$ dans $a(u,v)$ et $\int_{\Gamma_R}\alpha\,u_E\,v$ dans $L(v)$`, R`Seulement dans $L(v)$`, R`Dans l'espace des fonctions test`, R`Seulement dans $a(u,v)$`], a: 0,
      why: R`Le flux dépend de l'inconnue $u$ : la partie $\alpha u$ reste à gauche (dans $a$, positive ⇒ coercivité), la partie $\alpha u_E$ passe à droite (dans $L$). Condition naturelle, comme Neumann.`, ref: "Robin : un échange avec l'extérieur" },
    { q: R`Que devient la condition de Robin quand $\alpha\to0$ ?`,
      c: [R`Neumann homogène : le flux sortant tend vers $0$ (bord isolé)`, R`Dirichlet $u=u_E$`, R`Une condition impossible`, R`Elle ne change pas`], a: 0,
      why: R`Le flux $-\kappa\partial_nu=\alpha(u-u_E)\to0$ : un mur infiniment épais est un isolant parfait. C'est $\alpha\to\infty$ qui donne Dirichlet ($u-u_E=-\frac\kappa\alpha\partial_nu\to0$).`, ref: "Robin : un échange avec l'extérieur" },
    { q: R`On impose $u(x_I)=u_D\neq0$ par **élimination** du nœud $I$. Que devient le second membre des nœuds libres ?`,
      c: [R`$F_\ell-\mathbb K_{\ell D}\,U_D$ : la valeur imposée passe au second membre`, R`$F_\ell$ inchangé`, R`$F_\ell+u_D$`, R`$F_\ell$ avec la ligne de $I$ multipliée par $u_D$`], a: 0,
      why: R`Les équations des nœuds libres sont $\mathbb K_{\ell\ell}U_\ell+\mathbb K_{\ell D}U_D=F_\ell$ ; le terme connu $\mathbb K_{\ell D}U_D$ change de côté. L'oublier revient à imposer $u_D=0$.`, ref: "Imposer Dirichlet : trois méthodes" },
    { q: R`Pour la **pénalisation** d'un nœud de Dirichlet, quelles modifications fait-on ?`,
      c: [R`$\mathbb K_{II}\mathrel{+}=\alpha_p$ et $F_I\mathrel{+}=\alpha_p\,u_D$ avec $\alpha_p$ très grand`, R`On supprime la ligne et la colonne de $I$`, R`$\mathbb K_{II}\leftarrow1$, le reste de la ligne $\leftarrow0$ et $F_I\leftarrow u_D$`, R`On multiplie toute la matrice par $\alpha_p$`], a: 0,
      why: R`C'est un Robin avec un $\alpha$ énorme : la ligne dit $\alpha_p(U_I-u_D)\approx0$. La deuxième réponse décrit l'élimination, la troisième le remplacement de ligne. Trop petit $\alpha_p$ : Dirichlet faux ; trop grand : matrice mal conditionnée.`, ref: "Imposer Dirichlet : trois méthodes" },
    { q: R`Pour le triangle $T^t$ de sommets $M_i^t$ et $F^t(\hat{\mathbf x})=B^t\hat{\mathbf x}+\mathbf b^t$, que vaut $|\det B^t|$ ?`,
      c: [R`$2\,\mathrm{mes}(T^t)$`, R`$\mathrm{mes}(T^t)$`, R`$\frac12\mathrm{mes}(T^t)$`, R`$\mathrm{mes}(\hat T)$`], a: 0,
      why: R`$F^t$ envoie $\hat T$ (aire $\frac12$) sur $T^t$ en multipliant les aires par $|\det B^t|$ : $\mathrm{mes}(T^t)=|\det B^t|\times\frac12$. C'est le facteur du changement de variable $\int_{T^t}\varphi=2\,\mathrm{mes}(T^t)\int_{\hat T}\hat\varphi$.`, ref: "La transformation affine" },
    { q: R`La formule de quadrature des **milieux d'arêtes** $\frac16\bigl[\hat\varphi(\tfrac12,0)+\hat\varphi(\tfrac12,\tfrac12)+\hat\varphi(0,\tfrac12)\bigr]$ sur $\hat T$ est d'ordre…`,
      c: [R`$2$ (exacte sur $\mathbb P_2$, pas sur $\hat x^3$)`, R`$1$`, R`$3$`, R`$0$`], a: 0,
      why: R`Elle intègre exactement $1,\hat x,\hat y,\hat x^2,\hat x\hat y,\hat y^2$ ($\frac12,\frac16,\frac16,\frac1{12},\frac1{24},\frac1{12}$) mais $\hat x^3$ donne $\frac1{24}\neq\frac1{20}$ : l'ordre est $2$.`, ref: "Formule de quadrature : définition et ordre" },
    { q: R`Quelle est la première chose à vérifier sur une formule de quadrature $\sum_k\omega_k\hat\varphi(\hat x_k)$ sur $\hat T$ ?`,
      c: [R`que la somme des poids vaut $\mathrm{mes}(\hat T)=\frac12$ (exactitude sur les constantes)`, R`que tous les poids sont positifs`, R`que la somme des poids vaut $1$`, R`qu'elle utilise exactement trois points`], a: 0,
      why: R`Sur $\hat\varphi\equiv c$ l'intégrale vaut $c\,\mathrm{mes}(\hat T)=\frac c2$ et la formule donne $c\sum\omega_k$ : il faut $\sum\omega_k=\frac12$. Des poids négatifs sont permis (ex. $1,1,1,-\frac52$ : somme $\frac12$).`, ref: "Formule de quadrature : définition et ordre" },
    { q: R`Avec les milieux d'arêtes, le coefficient source élémentaire $f_1^t=\int_{T^t}f\psi_1^t$ est approché par…`,
      c: [R`$\frac{\mathrm{mes}(T^t)}6\bigl[f(P_{12})+f(P_{31})\bigr]$ ($P_{ij}$ : milieux des arêtes adjacentes à $M_1^t$)`, R`$\frac{\mathrm{mes}(T^t)}3f(M_1^t)$`, R`$\mathrm{mes}(T^t)\,f(G^t)$`, R`$\frac{\mathrm{mes}(T^t)}2\bigl[f(P_{12})+f(P_{23})\bigr]$`], a: 0,
      why: R`Poids $\frac{\mathrm{mes}}3$ à chaque milieu ; $\psi_1^t$ vaut $\frac12$ en $P_{12}$ et $P_{31}$, $0$ en $P_{23}$. Test : pour $f\equiv c$ la somme des trois composantes vaut $c\,\mathrm{mes}(T^t)$.`, ref: "Le vecteur source élémentaire" },
    { q: R`Problème de **Neumann homogène sur tout le bord** : $-\mathrm{div}(\kappa\nabla u)=f$, $\partial_nu=0$. Quelle condition est nécessaire pour qu'il ait une solution ?`,
      c: [R`$\int_\Omega f\,dX=0$ (et la solution est définie à une constante près)`, R`$f\ge0$ partout`, R`$\kappa$ constant`, R`$\int_\Omega u=0$`], a: 0,
      why: R`Avec $v=1$ dans la formulation : $a(u,1)=0$ donc $L(1)=\int f=0$. Sans cela la chaleur produite ne pourrait pas sortir. La matrice est singulière ($A\mathbf1=0$).`, ref: "Neumann : on impose le flux" }
  ];

  /* ============================================================ moteur */
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const heads = () => [...document.querySelectorAll('main h2, main h3')];
  const titreTxt = h => { const c = h.cloneNode(true); c.querySelectorAll('.anc, .rt, .num').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim().slice(0, 70); };
  const findHead = ref => { const n = norm(ref); return heads().find(h => norm(h.textContent).includes(n)); };
  const mathOpts = { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false };
  const typeset = node => { if (window.renderMathInElement) renderMathInElement(node, mathOpts); };
  const md = s => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/§([^§]+)§/g, '<code>$1</code>');   // gras (**…**) et code (§…§) dans les énoncés

  function build(root) {
    const id = root.dataset.course, qs = DATA[id]; if (!qs) return;
    const N = qs.length, key = 'qcm:' + id;
    let saved = null; try { saved = JSON.parse(LS.get(key) || 'null'); } catch (e) { }
    let answers, ordre;

    function demarre(melange) {
      root.innerHTML = ''; answers = new Array(N).fill(-1); ordre = [];
      const bar = el('div', 'qscore', root); bar.setAttribute('role', 'status');
      const txt = el('span', 'qtxt', bar), jauge = el('span', 'qbar', bar), fill = el('i', '', jauge);
      const best = el('span', 'qbest', bar);
      const again = el('button', 'xbtn', bar); again.type = 'button'; again.textContent = 'Recommencer'; again.onclick = () => { demarre(true); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      const bilan = el('div', 'qsum', root); bilan.hidden = true;
      const majBest = () => { best.textContent = saved ? `Meilleur score : ${saved.best}/${saved.total}` : 'Pas encore de score'; };
      const maj = () => {
        const rep = answers.filter(a => a >= 0).length, ok = answers.filter((a, i) => a === qs[i].a).length;
        txt.textContent = `${rep}/${N} répondues · ${ok} juste${ok > 1 ? 's' : ''}`;
        fill.style.width = (100 * rep / N) + '%';
        return { rep, ok };
      };
      qs.forEach((q, i) => {
        const idx = q.c.map((_, k) => k); if (melange) shuffle(idx);
        const card = el('article', 'qq', root);
        el('div', 'qn', card).textContent = i + 1;
        el('div', 'qstem', card).innerHTML = md(q.q);
        const opts = el('div', 'qopts', card); opts.setAttribute('role', 'group'); opts.setAttribute('aria-label', 'Réponses possibles');
        const why = el('div', 'qwhy', card); why.hidden = true; why.setAttribute('aria-live', 'polite');
        idx.forEach((k, pos) => {
          const b = el('button', 'qopt', opts); b.type = 'button'; b.dataset.k = k;
          b.innerHTML = `<span class="ql">${'ABCD'[pos]}</span><span class="qt">${md(q.c[k])}</span>`;
          b.onclick = () => {
            if (answers[i] >= 0) return;
            answers[i] = k;
            opts.querySelectorAll('.qopt').forEach(x => { const kk = +x.dataset.k; x.disabled = true; if (kk === q.a) x.classList.add('ok'); else if (kk === k) x.classList.add('ko'); });
            const bon = k === q.a, h = q.ref && findHead(q.ref);
            why.innerHTML = `<b class="${bon ? 'oui' : 'non'}">${bon ? 'Exact.' : 'Pas tout à fait.'}</b> ${md(q.why)}` + (h ? ` <span class="qref">À revoir : <a href="#${h.id}">${titreTxt(h)}</a></span>` : '');
            why.hidden = false; typeset(why);
            const s = maj();
            if (s.rep === N) fin(s.ok);
          };
        });
      });
      const fin = ok => {
        if (!saved || ok > saved.best) saved = { best: ok, total: N, t: Date.now() }; else saved.total = N;
        LS.set(key, JSON.stringify(saved)); majBest();
        const rate = ok / N;
        const faux = qs.map((q, i) => answers[i] !== q.a ? q : null).filter(Boolean);
        const liens = faux.map(q => { const h = q.ref && findHead(q.ref); return h ? `<li><a href="#${h.id}">${titreTxt(h)}</a></li>` : ''; }).filter((v, i, a) => v && a.indexOf(v) === i).join('');
        bilan.className = 'qsum ' + (rate >= .9 ? 'top' : rate >= .6 ? 'moy' : 'bas');
        bilan.innerHTML = `<b>Score : ${ok}/${N}</b> — ` + (rate >= .9 ? 'excellent : tu maîtrises cette matière.' : rate >= .6 ? 'bien, il reste quelques points à consolider.' : 'à retravailler : relis les sections ci-dessous puis recommence.')
          + (liens ? `<div class="qrev">Sections à revoir :<ul>${liens}</ul></div>` : '');
        bilan.hidden = false; bilan.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      majBest(); maj();
      typeset(root);
    }
    demarre(false);
  }

  addEventListener('DOMContentLoaded', () => document.querySelectorAll('.qcm[data-course]').forEach(build));
  window.QCM = { data: DATA };
})();
