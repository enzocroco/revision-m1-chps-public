# -*- coding: utf-8 -*-
"""conditions_limites_1d.py -- Dirichlet, Neumann, Robin sur le plus petit problème possible : une barre.

    -(kappa u')' = f   sur ]0, L[        (kappa et f constants)

Aux deux bouts (x = 0 : normale sortante n = -1 ; x = L : normale sortante n = +1), on choisit une condition :

    dirichlet(uD)        u = uD                                (on impose la TEMPÉRATURE)
    neumann(g)           -kappa * du/dn = g                    (on impose le FLUX SORTANT ; g = 0 : bout isolé)
    robin(alpha, uE)     -kappa * du/dn = alpha * (u - uE)     (échange avec l'extérieur)

En 1D, « l'intégrale sur le bord » d'un terme est juste la valeur au point : le code reste minuscule et on voit
exactement où chaque condition entre dans le système  A U = F.  (En 2D, ce sont les arêtes de bord ; mêmes idées.)
"""
import numpy as np


# ------------------------------------------------------------------ les trois conditions (de simples étiquettes)
def dirichlet(uD):
    return ("D", uD)


def neumann(g):
    return ("N", g)


def robin(alpha, uE):
    return ("R", alpha, uE)


# ------------------------------------------------------------------ maillage et termes de volume
def maillage(L, n):
    """n éléments de même longueur h = L/n : n+1 nœuds x_0 = 0, ..., x_n = L."""
    return np.linspace(0.0, L, n + 1)


def rigidite_et_source(x, kappa, f):
    """K (rigidité) et F (source), SANS aucune condition aux limites, assemblés élément par élément."""
    N = len(x)
    K = np.zeros((N, N))
    F = np.zeros(N)
    for e in range(N - 1):                                         # l'élément e relie les nœuds e et e+1
        h = x[e + 1] - x[e]
        K[e:e + 2, e:e + 2] += kappa / h * np.array([[1.0, -1.0], [-1.0, 1.0]])
        F[e:e + 2] += f * h / 2
    return K, F


# ------------------------------------------------------------------ comment CHAQUE condition entre dans le système
def termes_de_bord(K, F, I, cl):
    """Termes de bord du nœud I (Neumann et Robin entrent « tout seuls », par la formulation variationnelle) :
         Neumann : L(v) reçoit  - g * v(x_I)                  ->  F[I] -= g
         Robin   : a(u,v) reçoit  alpha * u(x_I) * v(x_I)     ->  K[I, I] += alpha
                   L(v) reçoit    alpha * uE * v(x_I)         ->  F[I] += alpha * uE
         Dirichlet : rien ici (c'est une contrainte sur l'espace : voir les trois méthodes ci-dessous)."""
    if cl[0] == "N":
        F[I] -= cl[1]
    elif cl[0] == "R":
        K[I, I] += cl[1]
        F[I] += cl[1] * cl[2]


def dirichlet_elimination(K, F, imposes):
    """Les nœuds imposés ne sont plus des inconnues : on les retire.   K_ll U_l = F_l - K_lD U_D."""
    N = len(F)
    D = [I for I, _ in imposes]
    uD = np.array([v for _, v in imposes], dtype=float)
    libres = [I for I in range(N) if I not in D]
    U = np.zeros(N)
    U[D] = uD
    U[libres] = np.linalg.solve(K[np.ix_(libres, libres)], F[libres] - K[np.ix_(libres, D)] @ uD)
    return U


def dirichlet_penalisation(K, F, imposes, alpha=1e8):
    """C'est un Robin avec un alpha ÉNORME :  u - uD = -(kappa/alpha) du/dn  ~  0."""
    for I, uD in imposes:
        K[I, I] += alpha
        F[I] += alpha * uD
    return K, F


def dirichlet_lignes(K, F, imposes):
    """On remplace l'équation du nœud I par « U_I = uD » (ligne de l'identité). Exact, mais K n'est plus symétrique."""
    for I, uD in imposes:
        K[I, :] = 0.0
        K[I, I] = 1.0
        F[I] = uD
    return K, F


# ------------------------------------------------------------------ résolution complète
def resout(x, kappa, f, gauche, droite, methode="elimination", alpha_pen=1e8):
    """Solution éléments finis P1 aux nœuds. methode : 'elimination', 'penalisation' ou 'lignes'."""
    K, F = rigidite_et_source(x, kappa, f)
    N = len(x)
    imposes = []
    for I, cl in ((0, gauche), (N - 1, droite)):
        if cl[0] == "D":
            imposes.append((I, cl[1]))
        else:
            termes_de_bord(K, F, I, cl)
    if not imposes and all(cl[0] == "N" for cl in (gauche, droite)):
        raise ValueError("Neumann des deux côtés : K est singulière (les constantes sont dans son noyau) ; "
                         "il n'y a pas de solution unique.")
    if methode == "elimination":
        return dirichlet_elimination(K, F, imposes)
    if methode == "penalisation":
        K, F = dirichlet_penalisation(K, F, imposes, alpha_pen)
    elif methode == "lignes":
        K, F = dirichlet_lignes(K, F, imposes)
    else:
        raise ValueError("méthode inconnue : " + methode)
    return np.linalg.solve(K, F)


# ------------------------------------------------------------------ solution exacte (pour vérifier)
def exacte(x, L, kappa, f, gauche, droite):
    """u(x) = -f x^2/(2 kappa) + A x + B.  Chaque condition donne UNE équation linéaire sur (A, B) : on résout 2x2."""
    def equation(cl, X, n):                                       # n = -1 en x=0, +1 en x=L
        u0, du0 = -f * X * X / (2 * kappa), -f * X / kappa      # part de u(X) et de u'(X) due à la source
        if cl[0] == "D":                                          # u(X) = uD
            return [X, 1.0], cl[1] - u0
        if cl[0] == "N":                                          # -kappa n u'(X) = g
            return [-kappa * n, 0.0], cl[1] + kappa * n * du0
        a, uE = cl[1], cl[2]                                      # -kappa n u'(X) = alpha (u(X) - uE)
        return [-kappa * n - a * X, -a], a * (u0 - uE) + kappa * n * du0
    (l1, r1), (l2, r2) = equation(gauche, 0.0, -1), equation(droite, L, +1)
    A, B = np.linalg.solve(np.array([l1, l2]), np.array([r1, r2]))
    return -f * x ** 2 / (2 * kappa) + A * x + B
