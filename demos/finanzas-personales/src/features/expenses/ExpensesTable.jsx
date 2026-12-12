import { formatCurrency } from "./expenses.utils";

export default function ExpensesTable({ rows, onEdit, onDelete }) {
  return (
    <section className="expenses-table-card">
      <div className="expenses-table-card__top">
        <strong>{rows.length} registros encontrados</strong>
      </div>

      <div className="table-responsive">
        <table className="table expenses-table align-middle mb-0">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Descripción</th>
              <th>Categoría</th>
              <th>Tipo</th>
              <th className="text-end">Monto</th>
              <th className="text-end">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan="6">
                  <div className="expenses-empty">
                    No hay movimientos para mostrar.
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{transaction.transaction_date}</td>
                  <td>
                    <strong>{transaction.description}</strong>
                    {transaction.payment_method && (
                      <small>{transaction.payment_method}</small>
                    )}
                  </td>
                  <td>{transaction.category}</td>
                  <td>
                    <span
                      className={`expenses-badge expenses-badge--${transaction.type}`}
                    >
                      {transaction.type === "income" ? "Ingreso" : "Gasto"}
                    </span>
                  </td>
                  <td className="text-end">
                    <strong className={`amount amount--${transaction.type}`}>
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </strong>
                  </td>
                  <td className="text-end">
                    <div className="expenses-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => onEdit(transaction)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => onDelete(transaction.id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}