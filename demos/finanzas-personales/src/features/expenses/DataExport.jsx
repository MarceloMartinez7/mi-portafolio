import { getBudgets } from "./budgets.service";
import { getRecurringExpenses } from "./recurring.service";
import { formatCurrency } from "./expenses.utils";

function escapeCsv(value) {
  const text = String(value ?? "");

  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function buildTransactionsCsv(transactions, accounts) {
  const accountMap = new Map(accounts.map((account) => [account.id, account.name]));
  const headers = [
    "fecha",
    "tipo",
    "descripcion",
    "categoria",
    "monto",
    "metodo",
    "cuenta",
    "notas",
  ];

  const rows = transactions.map((transaction) => [
    transaction.transaction_date,
    transaction.type === "income" ? "Ingreso" : "Gasto",
    transaction.description,
    transaction.category,
    Number(transaction.amount) || 0,
    transaction.payment_method || transaction.paymentMethod || "",
    accountMap.get(transaction.account_id) || "",
    transaction.notes || "",
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\n");
}

export default function DataExport({ transactions, accounts, goals }) {
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  function handleCsvExport() {
    const csv = buildTransactionsCsv(transactions, accounts);
    downloadFile(
      `movimientos-finanzas-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      "text/csv;charset=utf-8"
    );
  }

  function handleBackupExport() {
    const payload = {
      exportedAt: new Date().toISOString(),
      transactions,
      accounts,
      goals,
      budgets: getBudgets(),
      recurringExpenses: getRecurringExpenses(),
    };

    downloadFile(
      `respaldo-finanzas-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8"
    );
  }

  return (
    <section className="expenses-panel" id="exportar">
      <div className="expenses-panel__header export-header">
        <div>
          <span className="expenses-kicker">Respaldo</span>
          <h2>Exportar datos</h2>
          <p>Descarga tus movimientos para Excel o un respaldo completo.</p>
        </div>

        <div className="export-actions">
          <button type="button" className="btn btn-outline-secondary" onClick={handleCsvExport}>
            CSV
          </button>
          <button type="button" className="expenses-btn-primary btn" onClick={handleBackupExport}>
            JSON
          </button>
        </div>
      </div>

      <div className="export-grid">
        <article>
          <span>Movimientos</span>
          <strong>{transactions.length}</strong>
        </article>

        <article>
          <span>Ingresos historicos</span>
          <strong>{formatCurrency(totalIncome)}</strong>
        </article>

        <article>
          <span>Gastos historicos</span>
          <strong>{formatCurrency(totalExpenses)}</strong>
        </article>

        <article>
          <span>Metas guardadas</span>
          <strong>{goals.length}</strong>
        </article>
      </div>
    </section>
  );
}
