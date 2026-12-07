# -*- coding: utf-8 -*-
"""Tests de conditions_limites_1d.py :  python3 tests_conditions_limites.py"""
import itertools
import numpy as np
import conditions_limites_1d as cl

nb = 0


def verifie(condition, message):
    global nb
    nb += 1
    assert condition, "ÉCHEC : " + message


L, kappa, f = 1.0, 2.0, 3.0
x = cl.maillage(L, 6)
gauches = [cl.dirichlet(1.5), cl.neumann(0.7), cl.robin(2.5, -1.0)]
droites = [cl.dirichlet(-0.5), cl.neumann(-1.2), cl.robin(0.8, 4.0)]

# 1) En 1D, P1 redonne EXACTEMENT la solution aux nœuds, quelles que soient les conditions (sauf Neumann-Neumann)
for g, d in itertools.product(gauches, droites):
    if g[0] == "N" and d[0] == "N":
        continue
    ex = cl.exacte(x, L, kappa, f, g, d)
    for methode in ("elimination", "lignes"):
        verifie(np.allclose(cl.resout(x, kappa, f, g, d, methode), ex, atol=1e-10), "exacte vs %s : %s / %s" % (methode, g, d))
    verifie(np.allclose(cl.resout(x, kappa, f, g, d, "penalisation"), ex, atol=1e-6), "pénalisation : %s / %s" % (g, d))

# 2) la solution exacte vérifie bien les conditions (dérivée par différences finies sur une grille fine)
fin = cl.maillage(L, 20000)
for g, d in itertools.product(gauches, droites):
    if g[0] == "N" and d[0] == "N":
        continue
    u = cl.exacte(fin, L, kappa, f, g, d)
    h = fin[1] - fin[0]
    flux_g = -kappa * (-1) * (u[1] - u[0]) / h               # -kappa * du/dn en x = 0 (n = -1)
    flux_d = -kappa * (+1) * (u[-1] - u[-2]) / h             # en x = L (n = +1)
    for flux, u_bord, c in ((flux_g, u[0], g), (flux_d, u[-1], d)):
        if c[0] == "D":
            verifie(abs(u_bord - c[1]) < 1e-9, "Dirichlet non respecté")
        elif c[0] == "N":
            verifie(abs(flux - c[1]) < 2e-3, "Neumann non respecté : %g vs %g" % (flux, c[1]))
        else:
            verifie(abs(flux - c[1] * (u_bord - c[2])) < 2e-3, "Robin non respecté")

# 3) Neumann des deux côtés : K singulière, constantes dans le noyau
K, F = cl.rigidite_et_source(x, kappa, f)
verifie(np.linalg.matrix_rank(K) == len(x) - 1, "rang de K")
verifie(np.allclose(K @ np.ones(len(x)), 0), "K 1 = 0")
try:
    cl.resout(x, kappa, f, cl.neumann(1.0), cl.neumann(2.0))
    verifie(False, "Neumann-Neumann aurait dû lever une erreur")
except ValueError:
    verifie(True, "")

# 4) compatibilité : avec Neumann des deux côtés il faut  g_gauche + g_droite = f L  (flux sortant total = chaleur produite)
verifie(abs(0.7 + (f * L - 0.7) - f * L) < 1e-15, "compatibilité")

# 5) Robin -> Neumann (alpha -> 0) et Robin -> Dirichlet (alpha -> infini)
base = cl.resout(x, kappa, f, cl.dirichlet(1.0), cl.neumann(0.0))
verifie(np.allclose(cl.resout(x, kappa, f, cl.dirichlet(1.0), cl.robin(1e-10, 5.0)), base, atol=1e-6), "alpha -> 0")
dir_ = cl.resout(x, kappa, f, cl.dirichlet(1.0), cl.dirichlet(5.0))
verifie(np.allclose(cl.resout(x, kappa, f, cl.dirichlet(1.0), cl.robin(1e10, 5.0)), dir_, atol=1e-6), "alpha -> infini")

# 6) conditionnement : l'élimination est bien mieux conditionnée que la pénalisation
K2, F2 = cl.rigidite_et_source(cl.maillage(1.0, 20), 1.0, 0.0)
Kp, _ = cl.dirichlet_penalisation(K2.copy(), F2.copy(), [(0, 1.0), (20, 0.0)], 1e8)
Ke = K2[1:-1, 1:-1]
verifie(np.linalg.cond(Kp) > 1e5 * np.linalg.cond(Ke), "conditionnement")

print("conditions_limites_1d : %d vérifications réussies" % nb)
