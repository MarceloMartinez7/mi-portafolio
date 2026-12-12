import { formatCurrency } from "./expenses.utils";
import ExpensesQuickActions from "./ExpensesQuickActions.jsx";

function getMonthLabel(month) {
  if (!month) return "Mes actual";

  const [year, monthNumber] = month.split("-");
  const date = new Date(Number(year), Number(monthNumber) - 1, 1);

  return new Intl.DateTimeFormat("es-NI", {
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function ExpensesDashboard({
  summary,
  month,
  onQuickAdd,
}) {
  const expenseRatio =
    summary.income > 0
      ? Math.min((summary.expenses / summary.income) * 100, 100)
      : summary.expenses > 0
        ? 100
        : 0;

  const available = summary.balance;

  const statusText =
    summary.income <= 0 && summary.expenses <= 0
      ? "Todavía no hay movimientos registrados."
      : available >= 0
        ? `Disponible estimado: ${formatCurrency(available)}`
        : `Te pasaste por ${formatCurrency(Math.abs(available))}`;

  return (
    <section className="finance-dashboard" id="inicio">
      <article className="finance-balance-card">
        <div className="finance-balance-card__top">
          <div>
            <span className="expenses-kicker">Resumen mensual</span>
            <h1>{getMonthLabel(month)}</h1>
          </div>

          <span className="finance-pill">
            {summary.totalTransactions} movimientos
          </span>
        </div>

        <div className="finance-balance-card__amount">
          <span>Balance actual</span>
          <strong>{formatCurrency(summary.balance)}</strong>
          <p>{statusText}</p>
        </div>

        <div className="finance-progress">
          <div className="finance-progress__head">
            <span>Gastos usados</span>
            <strong>{Math.round(expenseRatio)}%</strong>
          </div>
          <div className="finance-progress__track">
            <div
              className="finance-progress__bar"
              style={{ width: `${expenseRatio}%` }}
            />
          </div>
        </div>

        <ExpensesQuickActions onQuickAdd={onQuickAdd} />
      </article>

      <div className="finance-stat-grid">
        <article className="finance-stat finance-stat--income">
          <span>Ingresos</span>
          <strong>{formatCurrency(summary.income)}</strong>
        </article>

        <article className="finance-stat finance-stat--expense">
          <span>Gastos</span>
          <strong>{formatCurrency(summary.expenses)}</strong>
        </article>

        <article className="finance-stat finance-stat--neutral">
          <span>Mayor gasto</span>
          <strong>{summary.topCategory}</strong>
        </article>
      </div>
    </section>
  );
}