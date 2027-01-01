#include <bits/stdc++.h>
using namespace std;

int n, m, timer_ = 0;
vector<vector<pair<int, int>>> adj;
vector<int> tin, low, comp;
vector<bool> isBridge;

void findBridges(int v, int parentEdge) {
    tin[v] = low[v] = ++timer_;
    for (auto [to, id] : adj[v]) {
        if (id == parentEdge) continue;
        if (tin[to]) {
            low[v] = min(low[v], tin[to]);
        } else {
            findBridges(to, id);
            low[v] = min(low[v], low[to]);
            if (low[to] > tin[v]) isBridge[id] = true;
        }
    }
}

// Etiqueta con c todos los vértices alcanzables sin cruzar puentes.
void label(int v, int c) {
    comp[v] = c;
    for (auto [to, id] : adj[v])
        if (!isBridge[id] && comp[to] == -1) label(to, c);
}

int main() {
    cin >> n >> m;
    adj.assign(n + 1, {});
    vector<pair<int, int>> edges(m);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        edges[i] = {u, v};
        adj[u].push_back({v, i});
        adj[v].push_back({u, i});
    }
    tin.assign(n + 1, 0);
    low.assign(n + 1, 0);
    isBridge.assign(m, false);
    findBridges(1, -1);  // el grafo es conexo

    comp.assign(n + 1, -1);
    int comps = 0;
    for (int v = 1; v <= n; v++)
        if (comp[v] == -1) label(v, comps++);

    // Grado de cada componente en el árbol de puentes.
    vector<int> deg(comps, 0);
    for (int i = 0; i < m; i++)
        if (isBridge[i]) {
            deg[comp[edges[i].first]]++;
            deg[comp[edges[i].second]]++;
        }
    int leaves = count(deg.begin(), deg.end(), 1);
    cout << (comps == 1 ? 0 : (leaves + 1) / 2) << "\n";
}
