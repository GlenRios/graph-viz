#include <bits/stdc++.h>
using namespace std;
using ll = long long;

vector<int> parent;

int find(int x) {
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}

int main() {
    int n, m;
    cin >> n >> m;
    vector<array<ll, 3>> edges(m);  // {coste, u, v}
    for (auto& e : edges) cin >> e[1] >> e[2] >> e[0];
    sort(edges.begin(), edges.end());

    parent.resize(n + 1);
    iota(parent.begin(), parent.end(), 0);

    ll total = 0;
    int used = 0;
    for (auto& [w, u, v] : edges) {
        int a = find((int)u), b = find((int)v);
        if (a == b) continue;  // cerraría un ciclo con las aristas ya elegidas
        parent[a] = b;
        total += w;
        used++;
    }
    if (used == n - 1) cout << total << "\n";
    else cout << "IMPOSIBLE\n";
}
