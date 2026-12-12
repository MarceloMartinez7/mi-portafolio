import { useEffect, useMemo, useState } from "react";
import {
  CATEGORY_OPTIONS,
  DEFAULT_ACCOUNT_ID,
  PAYMENT_METHODS,
  TRANSACTION_TYPES,
} from "./expenses.constants";
import { getToday } from "./expenses.utils";

function getFirstCategory(type) {
  return CATEGORY_OPTIONS[type]?.[0] || "";
}

function getEmptyForm(type = "expense") {
  return {
    type,
    description: "",
    category: getFirstCategory(type),
    amount: "",
    payment_method: PAYMENT_METHODS[0],
    account_id: DEFAULT_ACCOUNT_ID,
    transaction_date: getToday(),
    notes: "",
  };
}

export default function ExpensesForm({
  editingTransaction,
  initialType = "expense",
  accounts = [],
  onSave,
  onCancelEdit,
  onClose,
}) {
  const [form, setForm] = useState(() => getEmptyForm(initialType));

  useEffect(() => {
    if (!editingTransaction) {
      setForm(getEmptyForm(initialType));
      return;
    }

    setForm({
      type: editingTransaction.type,
      description: editingTransaction.description,
      category: editingTransaction.category,
      amount: editingTransaction.amount,
      payment_method: editingTransaction.payment_method,
      account_id: editingTransaction.account_id || DEFAULT_ACCOUNT_ID,
      transaction_date: editingTransaction.transaction_date,
      notes: editingTransaction.notes || "",
    });
  }, [editingTransaction, initialType]);

  const currentCategories = useMemo(() => {
    const baseCategories = CATEGORY_OPTIONS[form.type] || [];

    if (form.category && !baseCategories.includes(form.category)) {
      return [form.category, ...baseCategories];
    }

    return baseCategories;
  }, [form.type, form.category]);

  function handleChange(event) {
    const { name, value } = event.target;

    if (name === "type") {
      setForm((currentForm) => ({
        ...currentForm,
        type: value,
        category: getFirstCategory(value),
      }));

      return;
    }

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.description.trim()) {
      alert("La descripción es obligatoria.");
      return;
    }

    if (!form.amount || Number(form.amount) <= 0) {
      alert("El monto debe ser mayor que cero.");
      return;
    }

    if (!form.account_id) {
      alert("Seleccioná una cuenta.");
      return;
    }

    onSave(form);
  }

  const isIncome = form.type === "income";

  return (
    <section className="expenses-card expenses-form-card">
      <div className="expenses-card__header expenses-card__header--modal">
        <div>
          <span className="expenses-kicker">
            {editingTransaction ? "Edición" : "Registro"}
          </span>

          <h2>{editingTransaction ? "Editar movimiento" : "Nuevo movimiento"}</h2>

          <p>
            {editingTransaction
              ? "Actualizá el movimiento seleccionado."
              : "Agregá un ingreso o gasto sin dejar el dashboard."}
          </p>
        </div>

        <button
          type="button"
          className="finance-modal__close"
          onClick={onClose}
          aria-label="Cerrar formulario"
        >
          Cerrar
        </button>
      </div>

      <form onSubmit={handleSubmit} className="expenses-form">
        <div className="mb-3">
          <label className="form-label">Tipo de movimiento</label>
          <select
            className="form-select"
            name="type"
            value={form.type}
            onChange={handleChange}
          >
            {TRANSACTION_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">
            {isIncome ? "Descripción del ingreso" : "Descripción del gasto"}
          </label>
          <input
            className="form-control"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder={isIncome ? "Ej. Salario mensual" : "Ej. Supermercado"}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">
            {isIncome ? "Origen del ingreso" : "Categoría del gasto"}
          </label>
          <select
            className="form-select"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            {currentCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label">
              {isIncome ? "Monto recibido" : "Monto gastado"}
            </label>
            <input
              className="form-control"
              type="number"
              min="0"
              step="0.01"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="0.00"
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label">Fecha</label>
            <input
              className="form-control"
              type="date"
              name="transaction_date"
              value={form.transaction_date}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="row g-3 mt-1 mb-3">
          <div className="col-12 col-md-6">
            <label className="form-label">Método</label>
            <select
              className="form-select"
              name="payment_method"
              value={form.payment_method}
              onChange={handleChange}
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label">Cuenta / billetera</label>
            <select
              className="form-select"
              name="account_id"
              value={form.account_id}
              onChange={handleChange}
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Nota</label>
          <textarea
            className="form-control"
            rows="3"
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Detalle opcional"
          />
        </div>

        <div className="expenses-form__actions">
          <button className="btn expenses-btn-primary" type="submit">
            {editingTransaction ? "Guardar cambios" : "Guardar movimiento"}
          </button>

          <button
            className="btn btn-outline-secondary"
            type="button"
            onClick={editingTransaction ? onCancelEdit : onClose}
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
}