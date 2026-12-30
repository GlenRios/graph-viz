#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<ll> x(n), y(n);
    for (int i = 0; i < n; i++) cin >> x[i] >> y[i];

    const ll INF = LLONG_MAX;
    // best[v] = coste de la arista más barata que une v con el árbol construido.
    vector<ll> best(n, INF);
    vector<bool> inTree(n, false);
    best[0] = 0;

    ll total = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        for (int v = 0; v < n; v++)
            if (!inTree[v] && (u == -1 || best[v] < best[u])) u = v;
        inTree[u] = true;
        total += best[u];
        for (int v = 0; v < n; v++)
            if (!inTree[v]) best[v] = min(best[v], llabs(x[u] - x[v]) + llabs(y[u] - y[v]));
    }
    cout << total << "\n";
}
