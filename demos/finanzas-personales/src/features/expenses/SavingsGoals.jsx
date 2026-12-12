import { useMemo, useState } from "react";
import { formatCurrency, getToday } from "./expenses.utils";

const initialForm = {
  name: "",
  targetAmount: "",
  currentAmount: "",
  deadline: "",
  notes: "",
};

function getDaysLeft(deadline) {
  if (!deadline) return null;

  const today = new Date(`${getToday()}T00:00:00`);
  const end = new Date(`${deadline}T00:00:00`);
  const diff = Math.ceil((end - today) / 86400000);

  return diff;
}

export default function SavingsGoals({
  goals,
  onCreateGoal,
  onUpdateGoal,
  onDeleteGoal,
}) {
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const totals = useMemo(() => {
    return goals.reduce(
      (acc, goal) => {
        acc.current += Number(goal.currentAmount) || 0;
        acc.target += Number(goal.targetAmount) || 0;
        return acc;
      },
      { current: 0, target: 0 }
    );
  }, [goals]);

  const totalPercent =
    totals.target > 0 ? Math.min((totals.current / totals.target) * 100, 100) : 0;

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim() || Number(form.targetAmount) <= 0) return;

    if (editingId) {
      onUpdateGoal(editingId, form);
    } else {
      onCreateGoal(form);
    }

    resetForm();
  }

  function handleEdit(goal) {
    setEditingId(goal.id);
    setForm({
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      deadline: goal.deadline || "",
      notes: goal.notes || "",
    });
  }

  return (
    <section className="expenses-panel" id="metas">
      <div className="expenses-panel__header">
        <div>
          <span className="expenses-kicker">Ahorro</span>
          <h2>Metas de ahorro</h2>
          <p>Defini objetivos, fecha limite y cuanto llevas acumulado.</p>
        </div>
      </div>

      <div className="goals-summary">
        <article>
          <span>Ahorrado</span>
          <strong>{formatCurrency(totals.current)}</strong>
        </article>

        <article>
          <span>Meta total</span>
          <strong>{formatCurrency(totals.target)}</strong>
        </article>

        <article>
          <span>Progreso</span>
          <strong>{Math.round(totalPercent)}%</strong>
        </article>
      </div>

      <form className="goals-form" onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-12 col-md-4">
            <label className="form-label">Nombre</label>
            <input
              className="form-control"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ej: Fondo de emergencia"
            />
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label">Meta</label>
            <input
              className="form-control"
              type="number"
              min="0"
              step="0.01"
              name="targetAmount"
              value={form.targetAmount}
              onChange={handleChange}
              placeholder="10000"
            />
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label">Actual</label>
            <input
              className="form-control"
              type="number"
              min="0"
              step="0.01"
              name="currentAmount"
              value={form.currentAmount}
              onChange={handleChange}
              placeholder="2500"
            />
          </div>

          <div className="col-12 col-md-2">
            <label className="form-label">Fecha limite</label>
            <input
              className="form-control"
              type="date"
              name="deadline"
              value={form.deadline}
              onChange={handleChange}
            />
          </div>

          <div className="col-12 col-md-2 d-flex align-items-end">
            <button type="submit" className="expenses-btn-primary btn w-100">
              {editingId ? "Actualizar" : "Guardar"}
            </button>
          </div>

          <div className="col-12">
            <label className="form-label">Notas</label>
            <input
              className="form-control"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Opcional"
            />
          </div>
        </div>

        {editingId && (
          <button type="button" className="goals-cancel" onClick={resetForm}>
            Cancelar edicion
          </button>
        )}
      </form>

      <div className="goals-list">
        {goals.length === 0 ? (
          <div className="goals-empty">
            <strong>No hay metas todavia.</strong>
            <span>Agrega una meta para ver avance, pendiente y fecha limite.</span>
          </div>
        ) : (
          goals.map((goal) => {
            const percent =
              goal.targetAmount > 0
                ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
                : 0;
            const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);
            const daysLeft = getDaysLeft(goal.deadline);

            return (
              <article className="goal-item" key={goal.id}>
                <div className="goal-item__head">
                  <div>
                    <strong>{goal.name}</strong>
                    <span>
                      {formatCurrency(goal.currentAmount)} de{" "}
                      {formatCurrency(goal.targetAmount)}
                    </span>
                  </div>

                  <div className="goal-item__actions">
                    <button type="button" onClick={() => handleEdit(goal)}>
                      Editar
                    </button>
                    <button type="button" onClick={() => onDeleteGoal(goal.id)}>
                      Eliminar
                    </button>
                  </div>
                </div>

                <div className="goal-progress">
                  <div
                    className="goal-progress__bar"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="goal-item__footer">
                  <span>{Math.round(percent)}% completado</span>
                  <strong>{formatCurrency(remaining)} pendiente</strong>
                  {daysLeft !== null && (
                    <span>
                      {daysLeft >= 0
                        ? `${daysLeft} dias restantes`
                        : `${Math.abs(daysLeft)} dias atrasada`}
                    </span>
                  )}
                </div>

                {goal.notes && <p>{goal.notes}</p>}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
