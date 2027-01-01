import type { TableSnapshot } from '../../engine/types';

interface TablePanelProps {
  table: TableSnapshot;
}

export function TablePanel({ table }: TablePanelProps) {
  return (
    <div className="step-table-wrap">
      <p className="structure-name">{table.title}</p>
      <div className="step-table-scroll">
        <table className="step-table">
          <thead>
            <tr>
              <td />
              {table.colLabels.map((label, j) => (
                <th key={j} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.cells.map((row, i) => (
              <tr key={i}>
                <th scope="row">{table.rowLabels[i]}</th>
                {row.map((cell, j) => {
                  const role = table.highlights?.[`${i},${j}`];
                  return (
                    <td key={j} className={role ? `cell-${role}` : undefined}>
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
