import "./TechSpecsTable.css";
import { normalizeSpecs } from "../../utils/parseTechSpecs";

export default function TechSpecsTable({ specs, title = "Especificaciones técnicas" }) {
  const rows = normalizeSpecs(specs);
  if (!rows.length) return null;

  return (
    <div className="specs-card" role="region" aria-label={title}>
      <div className="specs-title">{title}</div>
      <table className="specs-table">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th scope="row">{r.label}</th>
              <td>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
