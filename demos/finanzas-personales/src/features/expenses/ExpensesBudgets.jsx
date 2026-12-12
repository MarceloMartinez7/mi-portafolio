import { useMemo, useState } from "react";
import { EXPENSE_CATEGORIES } from "./expenses.constants";
import { formatCurrency } from "./expenses.utils";

export default function ExpensesBudgets({
  month,
  budgetReport,
  onSaveBudget,
  onDeleteBudget,
}) {
  const [form, setForm] = useState({
    category: EXPENSE_CATEGORIES[0],
    amount: "",
  });

  const usedCategories = useMemo(() => {
    return budgetReport.rows.map((budget) => budget.category);
  }, [budgetReport.rows]);

  const availableCategories = useMemo(() => {
    return EXPENSE_CATEGORIES.filter(
      (category) =>
        !usedCategories.includes(category) || category === form.category
    );
  }, [usedCategories, form.category]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm({
      ...form,
      [name]: value,
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!month || !form.category || Number(form.amount) <= 0) return;

    onSaveBudget({
      month,
      category: form.category,
      amount: form.amount,
    });

    setForm({
      category: EXPENSE_CATEGORIES[0],
      amount: "",
    });
  }

  return (
    <section className="expenses-panel" id="presupuestos">
      <div className="expenses-panel__header">
        <div>
          <span className="expenses-kicker">Límites</span>
          <h2>Presupuestos del mes</h2>
          <p>
            Definí cuánto podés gastar por categoría. Para variar, el dinero no
            es infinito.
          </p>
        </div>
      </div>

      <div className="budget-summary">
        <article className="budget-summary__card">
          <span>Presupuesto total</span>
          <strong>{formatCurrency(budgetReport.totalBudget)}</strong>
        </article>

        <article className="budget-summary__card">
          <span>Gastado</span>
          <strong>{formatCurrency(budgetReport.totalSpent)}</strong>
        </article>

        <article className="budget-summary__card">
          <span>Disponible</span>
          <strong
            className={
              budgetReport.totalRemaining >= 0
                ? "amount--income"
                : "amount--expense"
            }
          >
            {formatCurrency(budgetReport.totalRemaining)}
          </strong>
        </article>
      </div>

      <form className="budget-form" onSubmit={handleSubmit}>
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-5">
            <label className="form-label">Categoría</label>
            <select
              className="form-select"
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              {availableCategories.map((category) => (
                <option value={category} key={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label">Monto límite</label>
            <input
              className="form-control"
              type="number"
              min="0"
              step="0.01"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="Ej: 4000"
            />
          </div>

          <div className="col-12 col-md-3">
            <button type="submit" className="expenses-btn-primary btn w-100">
              Guardar presupuesto
            </button>
          </div>
        </div>
      </form>

      <div className="budget-list">
        {budgetReport.rows.length === 0 ? (
          <div className="budget-empty">
            <strong>No hay presupuestos definidos.</strong>
            <span>
              Agregá límites por categoría para saber cuándo vas caminando hacia
              el desastre financiero con confianza.
            </span>
          </div>
        ) : (
          budgetReport.rows.map((budget) => (
            <article className="budget-item" key={budget.id}>
              <div className="budget-item__head">
                <div>
                  <strong>{budget.category}</strong>
                  <span>
                    {formatCurrency(budget.spent)} de{" "}
                    {formatCurrency(budget.amount)}
                  </span>
                </div>

                <button
                  type="button"
                  className="budget-item__delete"
                  onClick={() => onDeleteBudget(budget.id)}
                >
                  Eliminar
                </button>
              </div>

              <div className="budget-progress">
                <div
                  className={`budget-progress__bar budget-progress__bar--${budget.status}`}
                  style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                />
              </div>

              <div className="budget-item__footer">
                <span>{Math.round(budget.percentage)}% usado</span>

                <strong
                  className={
                    budget.remaining >= 0 ? "amount--income" : "amount--expense"
                  }
                >
                  {budget.remaining >= 0 ? "Disponible" : "Excedido"}:{" "}
                  {formatCurrency(Math.abs(budget.remaining))}
                </strong>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}