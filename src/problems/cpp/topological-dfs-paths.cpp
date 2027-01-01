#include <bits/stdc++.h>
using namespace std;
using ll = long long;

const ll MOD = 1000000007;
int n, m;
vector<vector<int>> adj;
vector<bool> used;
vector<int> post;

void dfs(int v) {
    used[v] = true;
    for (int to : adj[v])
        if (!used[to]) dfs(to);
    post.push_back(v);  // v se añade después de todos sus sucesores
}

int main() {
    cin >> n >> m;
    adj.assign(n + 1, {});
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
    }
    used.assign(n + 1, false);
    for (int v = 1; v <= n; v++)
        if (!used[v]) dfs(v);
    reverse(post.begin(), post.end());  // orden topológico

    // ways[v] = número de caminos de 1 a v; se recorre en orden topológico, de modo que
    // cuando se procesa v ya se han sumado todos sus predecesores.
    vector<ll> ways(n + 1, 0);
    ways[1] = 1;
    for (int v : post)
        for (int to : adj[v]) ways[to] = (ways[to] + ways[v]) % MOD;
    cout << ways[n] << "\n";
}
