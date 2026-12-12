import { useEffect, useMemo, useState } from "react";
import {
  CATEGORY_OPTIONS,
  PAYMENT_METHODS,
  RECURRENCE_OPTIONS,
  TRANSACTION_TYPES,
} from "./expenses.constants";
import {
  createRecurringExpense,
  deleteRecurringExpense,
  getRecurringExpenses,
  toggleRecurringExpense,
} from "./recurring.service";
import "./RecurringExpenses.css";

const initialForm = {
  type: "expense",
  description: "",
  amount: "",
  category: "",
  paymentMethod: PAYMENT_METHODS[0] || "",
  frequency: "monthly",
  nextDate: new Date().toISOString().slice(0, 10),
};

export default function RecurringExpenses({ onChange }) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(initialForm);

  const categoryOptions = useMemo(() => {
    return CATEGORY_OPTIONS[form.type] || [];
  }, [form.type]);

  useEffect(() => {
    setRows(getRecurringExpenses());
  }, []);

  useEffect(() => {
    setForm((currentForm) => ({
      ...currentForm,
      category: categoryOptions[0] || "",
    }));
  }, [categoryOptions]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.description.trim()) return;
    if (!form.amount || Number(form.amount) <= 0) return;
    if (!form.category) return;
    if (!form.nextDate) return;

    createRecurringExpense(form);

    setRows(getRecurringExpenses());
    setForm(initialForm);

    onChange?.();
  }

  function handleDelete(id) {
    deleteRecurringExpense(id);
    setRows(getRecurringExpenses());
    onChange?.();
  }

  function handleToggle(id) {
    toggleRecurringExpense(id);
    setRows(getRecurringExpenses());
    onChange?.();
  }

  return (
    <section className="recurring-card">
      <div className="recurring-card__header">
        <div>
          <span className="expenses-kicker">Automatizacion</span>
          <h2>Gastos recurrentes</h2>
          <p>
            Programa pagos fijos y manten el mes actualizado sin registrar lo
            mismo cada vez.
          </p>
        </div>
      </div>

      <form className="recurring-form" onSubmit={handleSubmit}>
        <div className="recurring-form__group">
          <label>Tipo</label>
          <select name="type" value={form.type} onChange={handleChange}>
            {TRANSACTION_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="recurring-form__group recurring-form__wide">
          <label>Descripcion</label>
          <input
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Ej: Internet, alquiler, Netflix"
          />
        </div>

        <div className="recurring-form__group">
          <label>Monto</label>
          <input
            name="amount"
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={handleChange}
            placeholder="0.00"
          />
        </div>

        <div className="recurring-form__group">
          <label>Categoria</label>
          <select name="category" value={form.category} onChange={handleChange}>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="recurring-form__group">
          <label>Metodo</label>
          <select
            name="paymentMethod"
            value={form.paymentMethod}
            onChange={handleChange}
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>

        <div className="recurring-form__group">
          <label>Frecuencia</label>
          <select
            name="frequency"
            value={form.frequency}
            onChange={handleChange}
          >
            {RECURRENCE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="recurring-form__group">
          <label>Proxima fecha</label>
          <input
            name="nextDate"
            type="date"
            value={form.nextDate}
            onChange={handleChange}
          />
        </div>

        <div className="recurring-form__actions">
          <button type="submit">Agregar recurrente</button>
        </div>
      </form>

      <div className="recurring-list">
        {rows.length === 0 ? (
          <div className="recurring-empty">
            <strong>No hay pagos recurrentes</strong>
            <span>Agrega alquiler, servicios o suscripciones para verlos aqui.</span>
          </div>
        ) : (
          rows.map((row) => (
            <article
              key={row.id}
              className={`recurring-item ${
                !row.active ? "recurring-item--disabled" : ""
              }`}
            >
              <div>
                <h3>{row.description}</h3>
                <p>
                  {row.category} - {row.paymentMethod} - Proximo:{" "}
                  <strong>{row.nextDate}</strong>
                </p>
              </div>

              <div className="recurring-item__amount">
                C$ {Number(row.amount).toFixed(2)}
              </div>

              <div className="recurring-item__actions">
                <button type="button" onClick={() => handleToggle(row.id)}>
                  {row.active ? "Pausar" : "Activar"}
                </button>

                <button
                  type="button"
                  className="danger"
                  onClick={() => handleDelete(row.id)}
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
