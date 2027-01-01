#include <bits/stdc++.h>
using namespace std;

// Literal "la persona u hace el turno s" = nodo 2*(u-1)+s; su negación es el nodo ^ 1.
int n, m, N, timer_ = 0, comps = 0;
vector<vector<int>> adj;
vector<int> tin, low, comp, st;
vector<bool> onStack;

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
    if (low[v] == tin[v]) {
        while (true) {
            int w = st.back();
            st.pop_back();
            onStack[w] = false;
            comp[w] = comps;
            if (w == v) break;
        }
        comps++;  // Tarjan numera las componentes en orden topológico inverso
    }
}

int main() {
    cin >> n >> m;
    N = 2 * n;
    adj.assign(N, {});
    for (int i = 0; i < m; i++) {
        int u, su, v, sv;
        cin >> u >> su >> v >> sv;
        int a = 2 * (u - 1) + su, b = 2 * (v - 1) + sv;
        // Cláusula (a o b): si a es falso, b debe ser verdadero, y viceversa.
        adj[a ^ 1].push_back(b);
        adj[b ^ 1].push_back(a);
    }
    tin.assign(N, 0);
    low.assign(N, 0);
    comp.assign(N, -1);
    onStack.assign(N, false);
    for (int v = 0; v < N; v++)
        if (!tin[v]) dfs(v);

    for (int u = 0; u < n; u++)
        if (comp[2 * u] == comp[2 * u + 1]) {
            cout << "NO\n";
            return 0;
        }
    cout << "YES\n";
    for (int u = 0; u < n; u++) {
        // Un literal es verdadero si su componente está más cerca de los sumideros,
        // es decir, si tiene número menor en la numeración de Tarjan.
        int shift = comp[2 * u + 1] < comp[2 * u] ? 1 : 0;
        cout << shift << (u + 1 < n ? ' ' : '\n');
    }
}
