#include <stdio.h>
#include <stdlib.h>
#include <omp.h>
#include "fonction.h"

int main(int argc, char *argv[]) {
    if (argc != 2) {
        fprintf(stderr, "Usage : %s <n>\n", argv[0]);
        return 1;
    }
    int n = atoi(argv[1]);
    double somme = 0.0;

    /* clause if : parallèle seulement si n est assez grand ; clause reduction : une somme privée par thread, additionnées à la fin */
    #pragma omp parallel for reduction(+:somme) if(n > 10000)
    for (int i = 1; i <= n; i++)
        somme += f(i);

    printf("Moyenne : %f\n", somme / n);
    return 0;
}
