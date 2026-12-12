import { formatCurrency } from "./expenses.utils";

export default function ExpensesSummary({ summary }) {
  const cards = [
    {
      label: "Ingresos del mes",
      value: formatCurrency(summary.income),
      tone: "income",
    },
    {
      label: "Gastos del mes",
      value: formatCurrency(summary.expenses),
      tone: "expense",
    },
    {
      label: "Balance",
      value: formatCurrency(summary.balance),
      tone: summary.balance >= 0 ? "income" : "expense",
    },
    {
      label: "Mayor gasto",
      value: summary.topCategory,
      tone: "neutral",
    },
  ];

  return (
    <section className="expenses-summary">
      <div className="row g-3">
        {cards.map((card) => (
          <div className="col-12 col-sm-6 col-xl-3" key={card.label}>
            <article className={`summary-card summary-card--${card.tone}`}>
              <span>{card.label}</span>
              <strong>{card.value}</strong>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}