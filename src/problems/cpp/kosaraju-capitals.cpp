#include <bits/stdc++.h>
using namespace std;

int n, m;
vector<vector<int>> adj, radj;
vector<bool> used;
vector<int> order_, comp;

void dfs1(int v) {
    used[v] = true;
    for (int to : adj[v])
        if (!used[to]) dfs1(to);
    order_.push_back(v);  // orden de salida
}

void dfs2(int v, int c) {
    comp[v] = c;
    for (int to : radj[v])
        if (comp[to] == -1) dfs2(to, c);
}

int main() {
    cin >> n >> m;
    adj.assign(n + 1, {});
    radj.assign(n + 1, {});
    vector<pair<int, int>> edges(m);
    for (auto& [u, v] : edges) {
        cin >> u >> v;
        adj[u].push_back(v);
        radj[v].push_back(u);
    }
    used.assign(n + 1, false);
    for (int v = 1; v <= n; v++)
        if (!used[v]) dfs1(v);

    // Segunda pasada sobre el grafo traspuesto, en orden de salida decreciente.
    comp.assign(n + 1, -1);
    int comps = 0;
    for (int i = n - 1; i >= 0; i--)
        if (comp[order_[i]] == -1) dfs2(order_[i], comps++);

    vector<int> size(comps, 0);
    for (int v = 1; v <= n; v++) size[comp[v]]++;
    vector<bool> hasIncoming(comps, false);
    for (auto [u, v] : edges)
        if (comp[u] != comp[v]) hasIncoming[comp[v]] = true;

    // Una ciudad llega a todas si y solo si su componente es la única sin entradas.
    int sources = 0, answer = 0;
    for (int c = 0; c < comps; c++)
        if (!hasIncoming[c]) sources++, answer = size[c];
    cout << (sources == 1 ? answer : 0) << "\n";
}
