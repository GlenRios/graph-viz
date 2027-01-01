#include <bits/stdc++.h>
using namespace std;

int n, m, timer_ = 0, comps = 0;
vector<vector<int>> adj;
vector<int> tin, low, comp;
vector<bool> onStack;
vector<int> st;

void dfs(int v) {
    tin[v] = low[v] = ++timer_;
    st.push_back(v);
    onStack[v] = true;
    for (int to : adj[v]) {
        if (!tin[to]) {
            dfs(to);
            low[v] = min(low[v], low[to]);
        } else if (onStack[to]) {
            low[v] = min(low[v], tin[to]);
        }
    }
    if (low[v] == tin[v]) {  // v es la raíz de una componente fuertemente conexa
        while (true) {
            int w = st.back();
            st.pop_back();
            onStack[w] = false;
            comp[w] = comps;
            if (w == v) break;
        }
        comps++;
    }
}

int main() {
    cin >> n >> m;
    adj.assign(n + 1, {});
    vector<pair<int, int>> edges(m);
    for (auto& [u, v] : edges) {
        cin >> u >> v;
        adj[u].push_back(v);
    }
    tin.assign(n + 1, 0);
    low.assign(n + 1, 0);
    comp.assign(n + 1, -1);
    onStack.assign(n + 1, false);
    for (int v = 1; v <= n; v++)
        if (!tin[v]) dfs(v);

    // Una componente sin aristas entrantes de otras no recibe el rumor de nadie.
    vector<bool> hasIncoming(comps, false);
    for (auto [u, v] : edges)
        if (comp[u] != comp[v]) hasIncoming[comp[v]] = true;
    cout << count(hasIncoming.begin(), hasIncoming.end(), false) << "\n";
}
