#include <stdio.h>
#include <stdlib.h>
#include <mpi.h>

#define INF 999

int main(int argc, char *argv[]) {
    int rang, p, n, n_loc, origine, i, j;
    int *mat_loc, *dist_loc, *dist_glob = NULL, *couvert, *ligne = NULL;
    FILE *fichier = NULL;

    MPI_Init(&argc, &argv);
    MPI_Comm_rank(MPI_COMM_WORLD, &rang);
    MPI_Comm_size(MPI_COMM_WORLD, &p);

    /* a) le processus 0 lit n et le diffuse */
    if (rang == 0) {
        fichier = fopen("matrice_adj.txt", "r");
        if (!fichier || fscanf(fichier, "%d", &n) != 1) MPI_Abort(MPI_COMM_WORLD, 1);
    }
    MPI_Bcast(&n, 1, MPI_INT, 0, MPI_COMM_WORLD);
    n_loc = n / p;                                     /* n est un multiple de p */

    mat_loc  = malloc(n * n_loc * sizeof(int));        /* n lignes, mes n_loc colonnes */
    dist_loc = malloc(n_loc * sizeof(int));
    couvert  = calloc(n, sizeof(int));                 /* connu de tous : mis à jour partout de la même façon */
    if (rang == 0) { ligne = malloc(n * sizeof(int)); dist_glob = malloc(n * sizeof(int)); }

    /* b) répartition par blocs de colonnes : pour chaque ligne, 0 la lit et en distribue n_loc valeurs à chacun */
    for (i = 0; i < n; i++) {
        if (rang == 0)
            for (j = 0; j < n; j++) fscanf(fichier, "%d", &ligne[j]);
        MPI_Scatter(ligne, n_loc, MPI_INT, &mat_loc[i * n_loc], n_loc, MPI_INT, 0, MPI_COMM_WORLD);
    }
    if (rang == 0) fclose(fichier);

    if (rang == 0) { printf("Entrez l'origine : "); fflush(stdout); scanf("%d", &origine); }
    MPI_Bcast(&origine, 1, MPI_INT, 0, MPI_COMM_WORLD);

    for (j = 0; j < n_loc; j++) dist_loc[j] = (rang * n_loc + j == origine) ? 0 : INF;

    for (i = 0; i < n - 1; i++) {
        /* partie 1 : minimum local, puis minimum global (valeur ET indice) par MPI_Allreduce / MPI_MINLOC */
        struct { int val; int idx; } loc = { INF, -1 }, glob;
        for (j = 0; j < n_loc; j++) {
            int jg = rang * n_loc + j;
            if (!couvert[jg] && dist_loc[j] < loc.val) { loc.val = dist_loc[j]; loc.idx = jg; }
        }
        MPI_Allreduce(&loc, &glob, 1, MPI_2INT, MPI_MINLOC, MPI_COMM_WORLD);
        int pivot = glob.idx, dist_pivot = glob.val;
        if (pivot < 0) break;                          /* plus de sommet atteignable */
        couvert[pivot] = 1;

        /* partie 2 : mise à jour de mes colonnes ; seul dist[pivot] a circulé, la ligne pivot est dans mat_loc */
        for (j = 0; j < n_loc; j++) {
            int jg = rang * n_loc + j;
            if (!couvert[jg] && dist_pivot + mat_loc[pivot * n_loc + j] < dist_loc[j])
                dist_loc[j] = dist_pivot + mat_loc[pivot * n_loc + j];
        }
    }

    /* c) reconstitution du tableau des distances sur le processus 0 */
    MPI_Gather(dist_loc, n_loc, MPI_INT, dist_glob, n_loc, MPI_INT, 0, MPI_COMM_WORLD);
    if (rang == 0) {
        printf("Distances :");
        for (i = 0; i < n; i++) printf(" %3d", dist_glob[i]);
        printf("\n");
    }
    free(mat_loc); free(dist_loc); free(couvert);
    if (rang == 0) { free(ligne); free(dist_glob); }
    MPI_Finalize();
    return 0;
}
