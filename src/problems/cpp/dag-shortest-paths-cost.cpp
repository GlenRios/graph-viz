#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, ll>>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        ll w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        indeg[v]++;
    }

    // Orden topológico con el algoritmo de Kahn.
    vector<int> order;
    queue<int> q;
    for (int v = 1; v <= n; v++)
        if (indeg[v] == 0) q.push(v);
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        order.push_back(v);
        for (auto [to, w] : adj[v])
            if (--indeg[to] == 0) q.push(to);
    }

    // Relajar cada arista una sola vez, en orden topológico: al llegar a v su distancia
    // ya es definitiva porque todos sus predecesores se procesaron antes.
    const ll INF = LLONG_MAX;
    vector<ll> dist(n + 1, INF);
    dist[1] = 0;
    for (int v : order) {
        if (dist[v] == INF) continue;
        for (auto [to, w] : adj[v]) dist[to] = min(dist[to], dist[v] + w);
    }
    if (dist[n] == INF) cout << "unreachable\n";
    else cout << dist[n] << "\n";
}
