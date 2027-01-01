#include <bits/stdc++.h>
using namespace std;

int n, m, timer_ = 0;
vector<vector<int>> adj;
vector<int> tin, low;
vector<bool> isCut;

void dfs(int v, int parent) {
    tin[v] = low[v] = ++timer_;
    int children = 0;
    for (int to : adj[v]) {
        if (to == parent) continue;
        if (tin[to]) {
            low[v] = min(low[v], tin[to]);
        } else {
            dfs(to, v);
            low[v] = min(low[v], low[to]);
            // Un hijo que no puede subir por encima de v depende de v para llegar al resto.
            if (parent != 0 && low[to] >= tin[v]) isCut[v] = true;
            children++;
        }
    }
    if (parent == 0 && children >= 2) isCut[v] = true;  // la raíz separa si tiene 2+ hijos DFS
}

int main() {
    cin >> n >> m;
    adj.assign(n + 1, {});
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    tin.assign(n + 1, 0);
    low.assign(n + 1, 0);
    isCut.assign(n + 1, false);
    for (int v = 1; v <= n; v++)
        if (!tin[v]) dfs(v, 0);
    cout << count(isCut.begin(), isCut.end(), true) << "\n";
}
