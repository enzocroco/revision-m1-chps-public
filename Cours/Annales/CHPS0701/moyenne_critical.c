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

    #pragma omp parallel if(n > 10000)
    {
        double somme_locale = 0.0;              /* variable privée de chaque thread */

        #pragma omp for
        for (int i = 1; i <= n; i++)
            somme_locale += f(i);

        #pragma omp critical                     /* un seul thread à la fois ajoute sa somme à la somme globale */
        somme += somme_locale;
    }

    printf("Moyenne : %f\n", somme / n);
    return 0;
}
