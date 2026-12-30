#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, m;
    cin >> n >> m;
    vector<array<ll, 3>> edges(m);  // {u, v, w}
    vector<vector<int>> adj(n + 1);
    for (auto& e : edges) {
        cin >> e[0] >> e[1] >> e[2];
        adj[e[0]].push_back(e[1]);
    }

    const ll INF = LLONG_MAX;
    vector<ll> dist(n + 1, INF);
    dist[1] = 0;

    // n-1 pasadas: tras la pasada k, dist[v] <= peso del mejor camino de a lo sumo k aristas.
    for (int pass = 1; pass < n; pass++) {
        bool changed = false;
        for (auto& [u, v, w] : edges)
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                changed = true;
            }
        if (!changed) break;
    }

    // Una arista que aún se relaja apunta a un vértice afectado por un ciclo negativo.
    vector<bool> affected(n + 1, false);
    queue<int> q;
    for (auto& [u, v, w] : edges)
        if (dist[u] != INF && dist[u] + w < dist[v] && !affected[v]) {
            affected[v] = true;
            q.push((int)v);
        }
    // Todo lo alcanzable desde un vértice afectado también tiene distancia -infinito.
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u])
            if (!affected[v]) {
                affected[v] = true;
                q.push(v);
            }
    }

    if (dist[n] == INF) cout << "unreachable\n";
    else if (affected[n]) cout << "-inf\n";
    else cout << dist[n] << "\n";
}
