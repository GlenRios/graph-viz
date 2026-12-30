#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, m;
    ll limit;
    cin >> n >> m >> limit;
    const ll INF = LLONG_MAX / 4;
    vector<vector<ll>> d(n + 1, vector<ll>(n + 1, INF));
    for (int i = 1; i <= n; i++) d[i][i] = 0;
    for (int i = 0; i < m; i++) {
        int u, v;
        ll w;
        cin >> u >> v >> w;
        d[u][v] = min(d[u][v], w);
        d[v][u] = min(d[v][u], w);
    }

    // Invariante: tras el paso k, d[i][j] es la distancia mínima usando como intermedios
    // solo los vértices 1..k.
    for (int k = 1; k <= n; k++)
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= n; j++)
                if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];

    int best = -1, bestCount = INT_MAX;
    for (int i = 1; i <= n; i++) {
        int count = 0;
        for (int j = 1; j <= n; j++)
            if (j != i && d[i][j] <= limit) count++;
        if (count <= bestCount) bestCount = count, best = i;  // empate: gana el índice mayor
    }
    cout << best << "\n";
}
