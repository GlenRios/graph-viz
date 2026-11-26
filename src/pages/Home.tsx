import { Link } from 'react-router-dom';
import { algorithms, categoryLabels } from '../algorithms/registry';

export function Home() {
  return (
    <div>
      <h1>Visualización de algoritmos de grafos</h1>
      <p className="muted">Elige un algoritmo para verlo ejecutarse paso a paso.</p>

      <ul className="home-list">
        {algorithms.map((a) => (
          <li key={`${a.category}/${a.slug}`}>
            <Link to={`/${a.category}/${a.slug}`} className="home-card">
              <h3>{a.name}</h3>
              <span className="muted">{categoryLabels[a.category]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}