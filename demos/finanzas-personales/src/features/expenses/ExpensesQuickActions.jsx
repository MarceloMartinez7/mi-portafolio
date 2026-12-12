export default function ExpensesQuickActions({ onQuickAdd }) {
  return (
    <div className="quick-actions">
      <button
        type="button"
        className="quick-action quick-action--expense"
        onClick={() => onQuickAdd("expense")}
      >
        <span>Nuevo gasto</span>
        <strong>Registrar salida</strong>
      </button>

      <button
        type="button"
        className="quick-action quick-action--income"
        onClick={() => onQuickAdd("income")}
      >
        <span>Nuevo ingreso</span>
        <strong>Registrar entrada</strong>
      </button>
    </div>
  );
}