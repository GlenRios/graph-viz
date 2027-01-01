#include <bits/stdc++.h>
using namespace std;

int n, m, timer_ = 0, bridges = 0;
vector<vector<pair<int, int>>> adj;  // (vecino, id de la arista)
vector<int> tin, low;                // tin = instante de entrada; low = menor tin alcanzable

void dfs(int v, int parentEdge) {
    tin[v] = low[v] = ++timer_;
    for (auto [to, id] : adj[v]) {
        if (id == parentEdge) continue;  // se salta la arista por la que se llegó, no al padre
        if (tin[to]) {
            low[v] = min(low[v], tin[to]);  // arista de retroceso
        } else {
            dfs(to, id);
            low[v] = min(low[v], low[to]);
            if (low[to] > tin[v]) bridges++;  // el subárbol de "to" no puede escapar por encima de v
        }
    }
}

int main() {
    cin >> n >> m;
    adj.assign(n + 1, {});
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back({v, i});
        adj[v].push_back({u, i});
    }
    tin.assign(n + 1, 0);
    low.assign(n + 1, 0);
    for (int v = 1; v <= n; v++)
        if (!tin[v]) dfs(v, -1);
    cout << bridges << "\n";
}
