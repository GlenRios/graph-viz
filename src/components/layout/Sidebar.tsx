import { Link, NavLink } from 'react-router-dom';
import { algorithms, categoryLabels } from '../../algorithms/registry';
import type { Category } from '../../algorithms/registry';
import { ThemeToggle } from './ThemeToggle';

const categories = Object.keys(categoryLabels) as Category[];

export function Sidebar() {
  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-title">
        <h1 style={{ margin: 0, fontSize: 'inherit' }}>Algoritmos de grafos</h1>
      </Link>

      <nav>
        {categories.map((category) => {
          const items = algorithms.filter((a) => a.category === category);
          if (items.length === 0) return null;
          return (
            <div className="sidebar-group" key={category}>
              <h2>{categoryLabels[category]}</h2>
              <ul>
                {items.map((a) => (
                  <li key={a.slug}>
                    <NavLink to={`/${a.category}/${a.slug}`} className="sidebar-link">
                      {a.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <ThemeToggle />
      </div>
    </aside>
  );
}
