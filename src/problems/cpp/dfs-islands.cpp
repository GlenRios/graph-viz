#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<string> g(n);
    for (auto& row : g) cin >> row;

    const int dr[4] = {1, -1, 0, 0};
    const int dc[4] = {0, 0, 1, -1};
    int islands = 0, largest = 0;

    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            if (g[i][j] != '#') continue;
            // Nueva isla: DFS con pila explícita (evita desbordar la pila de recursión).
            islands++;
            int area = 0;
            vector<pair<int, int>> st = {{i, j}};
            g[i][j] = '.';  // se marca al apilar, así cada celda entra una sola vez
            while (!st.empty()) {
                auto [r, c] = st.back();
                st.pop_back();
                area++;
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
                    if (g[nr][nc] != '#') continue;
                    g[nr][nc] = '.';
                    st.push_back({nr, nc});
                }
            }
            largest = max(largest, area);
        }
    cout << islands << " " << largest << "\n";
}
