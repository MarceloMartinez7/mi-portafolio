import { formatCurrency, getAccountSummary } from "./expenses.utils";

export default function AccountsSummary({ transactions, accounts }) {
  const rows = getAccountSummary(transactions, accounts);

  return (
    <section className="expenses-panel accounts-summary-panel">
      <div className="expenses-panel__header">
        <div>
          <span className="expenses-kicker">Cuentas</span>
          <h2>Cuentas y billeteras</h2>
          <p>Saldo calculado según ingresos y gastos registrados.</p>
        </div>
      </div>

      <div className="accounts-grid">
        {rows.map((account) => (
          <article className="account-card" key={account.id}>
            <div>
              <span>{account.name}</span>
              <strong>{formatCurrency(account.balance)}</strong>
            </div>

            <div className="account-card__meta">
              <small>Ingresos: {formatCurrency(account.income)}</small>
              <small>Gastos: {formatCurrency(account.expenses)}</small>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}