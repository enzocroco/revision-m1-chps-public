# -*- coding: utf-8 -*-
"""Simulation des algorithmes sur l'hypercube H_d (n = 2^d noeuds) : produit global et produit préfixé.
A chaque étape k, tous les noeuds échangent EN MÊME TEMPS avec leur voisin selon la dimension k (identifiant XOR 2^k)."""
import random
from math import prod


def produit_global(X):                       # all-reduce
    n = len(X); d = n.bit_length() - 1
    Y = list(X)
    for k in range(d):
        recu = [Y[i ^ (1 << k)] for i in range(n)]      # échange simultané avec le voisin de dimension k
        Y = [Y[i] * recu[i] for i in range(n)]
    return Y


def produit_prefixe(X):                      # scan inclusif
    n = len(X); d = n.bit_length() - 1
    pi, tmp = list(X), list(X)               # pi : mon préfixe ; tmp : le produit de mon sous-cube
    for k in range(d):
        voisin = [i ^ (1 << k) for i in range(n)]
        recu = [tmp[v] for v in voisin]
        for i in range(n):
            if i > voisin[i]:                # le voisin est dans la moitié « inférieure » : ses valeurs me précèdent
                pi[i] = recu[i] * pi[i]
            tmp[i] = tmp[i] * recu[i]
    return pi


if __name__ == "__main__":
    for d in range(1, 7):
        n = 2 ** d
        X = [random.randint(1, 5) for _ in range(n)]
        assert produit_global(X) == [prod(X)] * n
        assert produit_prefixe(X) == [prod(X[:i + 1]) for i in range(n)]
    X = [2, 3, 5, 7]
    print("X               =", X)
    print("produit global  =", produit_global(X))
    print("produit préfixé =", produit_prefixe(X))
    print("hypercube : 6 dimensions testées, résultats exacts")
