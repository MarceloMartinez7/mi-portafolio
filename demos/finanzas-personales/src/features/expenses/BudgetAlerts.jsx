import { useMemo, useState } from "react";
import { Alert, Button, Form, ProgressBar } from "react-bootstrap";
import { EXPENSE_CATEGORIES } from "./expenses.constants";
import {
  buildBudgetAlerts,
  getBudgets,
  saveBudgets,
} from "./expenses.service";

export default function BudgetAlerts({ transactions }) {
  const [budgets, setBudgets] = useState(() => getBudgets());

  const alerts = useMemo(() => {
    return buildBudgetAlerts(transactions, budgets);
  }, [transactions, budgets]);

  function handleBudgetChange(category, value) {
    const cleanValue = value === "" ? "" : Number(value);

    const nextBudgets = {
      ...budgets,
      [category]: cleanValue,
    };

    setBudgets(nextBudgets);
    saveBudgets(nextBudgets);
  }

  const warningAlerts = alerts.filter((item) => item.status !== "ok");

  return (
    <section className="budget-alerts">
      <div className="budget-alerts__header">
        <div>
          <p className="budget-alerts__eyebrow">Presupuesto mensual</p>
          <h2>Alertas de presupuesto</h2>
          <p>
            Definí límites por categoría y la app te avisa cuando el gasto se
            empieza a pasar de listo.
          </p>
        </div>
      </div>

      {warningAlerts.length > 0 && (
        <div className="budget-alerts__warnings">
          {warningAlerts.map((item) => (
            <Alert
              key={item.category}
              variant={item.status === "danger" ? "danger" : "warning"}
              className="budget-alerts__alert"
            >
              <strong>{item.category}</strong>{" "}
              {item.status === "danger"
                ? "ya superó el presupuesto mensual."
                : "está cerca de alcanzar el presupuesto mensual."}
              <span>
                C$ {item.spent.toFixed(2)} de C$ {item.limit.toFixed(2)}
              </span>
            </Alert>
          ))}
        </div>
      )}

      <div className="budget-alerts__grid">
        {EXPENSE_CATEGORIES.map((category) => {
          const alert = alerts.find((item) => item.category === category);
          const percent = alert?.percent || 0;
          const spent = alert?.spent || 0;
          const limit = Number(budgets[category]) || 0;

          let progressVariant = "success";

          if (percent >= 100) {
            progressVariant = "danger";
          } else if (percent >= 80) {
            progressVariant = "warning";
          }

          return (
            <article className="budget-alerts__card" key={category}>
              <div className="budget-alerts__card-head">
                <h3>{category}</h3>
                <span>{percent}%</span>
              </div>

              <ProgressBar
                now={Math.min(percent, 100)}
                variant={progressVariant}
                className="budget-alerts__progress"
              />

              <div className="budget-alerts__amounts">
                <span>Gastado: C$ {spent.toFixed(2)}</span>
                <span>Límite: C$ {limit.toFixed(2)}</span>
              </div>

              <Form.Group>
                <Form.Label>Límite mensual</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  step="0.01"
                  value={budgets[category] ?? ""}
                  onChange={(event) =>
                    handleBudgetChange(category, event.target.value)
                  }
                  placeholder="Ej: 3000"
                />
              </Form.Group>
            </article>
          );
        })}
      </div>
    </section>
  );
}