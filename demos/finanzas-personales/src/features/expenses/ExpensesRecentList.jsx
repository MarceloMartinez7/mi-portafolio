import { formatCurrency } from "./expenses.utils";

function formatDate(value) {
  if (!value) return "Sin fecha";

  return new Intl.DateTimeFormat("es-NI", {
    day: "2-digit",
    month: "short",
  }).format(new Date(`${value}T00:00:00`));
}

export default function ExpensesRecentList({ rows, onEdit, onDelete, onQuickAdd }) {
  return (
    <section className="expenses-panel expenses-recent-panel">
      <div className="expenses-panel__header">
        <div>
          <span className="expenses-kicker">Actividad</span>
          <h2>Últimos movimientos</h2>
        </div>

        <button
          type="button"
          className="btn expenses-btn-primary"
          onClick={() => onQuickAdd("expense")}
        >
          Agregar
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="recent-empty">
          <strong>No hay movimientos todavía.</strong>
          <span>Cuando agregués algo, va a aparecer aquí. Impactante tecnología.</span>
        </div>
      ) : (
        <div className="recent-list">
          {rows.map((transaction) => (
            <article className="recent-item" key={transaction.id}>
              <div className={`recent-item__mark recent-item__mark--${transaction.type}`} />

              <div className="recent-item__content">
                <strong>{transaction.description}</strong>
                <span>
                  {formatDate(transaction.transaction_date)} · {transaction.category}
                </span>
              </div>

              <div className="recent-item__amount">
                <strong className={`amount amount--${transaction.type}`}>
                  {transaction.type === "income" ? "+" : "-"}
                  {formatCurrency(transaction.amount)}
                </strong>

                <div className="recent-item__actions">
                  <button type="button" onClick={() => onEdit(transaction)}>
                    Editar
                  </button>
                  <button type="button" onClick={() => onDelete(transaction.id)}>
                    Eliminar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}