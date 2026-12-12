import { FiGrid, FiList } from "react-icons/fi";
import "./ProductsToolbar.css";

export default function ProductsToolbar({ view, onViewChange, sortBy, onSortChange, total }) {
  return (
    <div className="products-toolbar">
      <div className="left">
        <strong>{total}</strong> resultados
      </div>

      <div className="right">
        <label className="sort">
          Ordenar por:
          <select value={sortBy} onChange={(e) => onSortChange(e.target.value)}>
            <option value="name-asc">Nombre (A–Z)</option>
            <option value="name-desc">Nombre (Z–A)</option>
            <option value="brand-asc">Marca (A–Z)</option>
            <option value="brand-desc">Marca (Z–A)</option>
            <option value="recent">Más recientes</option>
          </select>
        </label>

        <div className="view-toggle" role="tablist" aria-label="Cambiar vista">
          <button
            type="button"
            className={`toggle-btn ${view === "grid" ? "active" : ""}`}
            onClick={() => onViewChange("grid")}
            aria-pressed={view === "grid"}
            title="Vista de cuadricula"
          >
            <FiGrid size={18} />
          </button>
          <button
            type="button"
            className={`toggle-btn ${view === "list" ? "active" : ""}`}
            onClick={() => onViewChange("list")}
            aria-pressed={view === "list"}
            title="Vista de lista"
          >
            <FiList size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
