#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int a, b;  // el curso a es requisito del curso b
        cin >> a >> b;
        adj[a].push_back(b);
        indeg[b]++;
    }

    // Cada vuelta del bucle externo es un semestre: se cursan a la vez todos los cursos
    // cuyos requisitos ya están aprobados.
    vector<int> current;
    for (int v = 1; v <= n; v++)
        if (indeg[v] == 0) current.push_back(v);

    int semesters = 0, taken = 0;
    while (!current.empty()) {
        semesters++;
        vector<int> next;
        for (int v : current) {
            taken++;
            for (int to : adj[v])
                if (--indeg[to] == 0) next.push_back(to);
        }
        current = next;
    }
    cout << (taken == n ? semesters : -1) << "\n";
}
