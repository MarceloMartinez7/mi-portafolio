import { useEffect, useMemo, useState } from "react";
import AccountsSummary from "./AccountsSummary.jsx";
import ExpensesDashboard from "./ExpensesDashboard.jsx";
import ExpensesFilters from "./ExpensesFilters.jsx";
import ExpensesForm from "./ExpensesForm.jsx";
import ExpensesRecentList from "./ExpensesRecentList.jsx";
import ExpensesTable from "./ExpensesTable.jsx";
import RecurringExpenses from "./RecurringExpenses.jsx";
import BudgetAlerts from "./BudgetAlerts.jsx";
import SavingsGoals from "./SavingsGoals.jsx";
import DataExport from "./DataExport.jsx";
import {
  createTransaction,
  deleteTransaction,
  getAccounts,
  getTransactions,
  updateTransaction,
} from "./expenses.service";
import { applyDueRecurringExpenses } from "./recurring.service";
import {
  createSavingsGoal,
  deleteSavingsGoal,
  getSavingsGoals,
  updateSavingsGoal,
} from "./savingsGoals.service";
import {
  filterTransactions,
  getCurrentMonth,
  getMonthlySummary,
  getTransactionMonth,
} from "./expenses.utils";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "./expenses.constants";
import "./Expenses.css";

export default function ExpensesPage() {
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [goals, setGoals] = useState([]);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [formType, setFormType] = useState(null);

  const [filters, setFilters] = useState({
    month: getCurrentMonth(),
    type: "",
    category: "",
    account_id: "",
  });

  function refreshTransactions() {
    setTransactions(getTransactions());
  }

  function refreshAccounts() {
    setAccounts(getAccounts());
  }

  function refreshGoals() {
    setGoals(getSavingsGoals());
  }

  useEffect(() => {
    applyDueRecurringExpenses();
    refreshTransactions();
    refreshAccounts();
    refreshGoals();
  }, []);

  const categoryOptions = useMemo(() => {
    const transactionCategories = transactions
      .filter((transaction) => {
        if (!filters.type) return true;
        return transaction.type === filters.type;
      })
      .map((transaction) => transaction.category);

    const baseCategories =
      filters.type === "income"
        ? INCOME_CATEGORIES
        : filters.type === "expense"
          ? EXPENSE_CATEGORIES
          : [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

    return Array.from(new Set([...baseCategories, ...transactionCategories]));
  }, [transactions, filters.type]);

  const filteredTransactions = useMemo(() => {
    return filterTransactions(transactions, filters);
  }, [transactions, filters]);

  const monthTransactions = useMemo(() => {
    return transactions.filter(
      (transaction) =>
        getTransactionMonth(transaction.transaction_date) === filters.month
    );
  }, [transactions, filters.month]);

  const recentTransactions = useMemo(() => {
    return monthTransactions.slice(0, 5);
  }, [monthTransactions]);

  const summary = useMemo(() => {
    return getMonthlySummary(transactions, filters.month || getCurrentMonth());
  }, [transactions, filters.month]);

  function openCreateForm(type) {
    setEditingTransaction(null);
    setFormType(type);
  }

  function closeForm() {
    setEditingTransaction(null);
    setFormType(null);
  }

  function handleSave(payload) {
    if (editingTransaction) {
      const nextTransactions = updateTransaction(editingTransaction.id, payload);
      setTransactions(nextTransactions);
      closeForm();
      return;
    }

    const nextTransactions = createTransaction(payload);
    setTransactions(nextTransactions);
    closeForm();
  }

  function handleEdit(transaction) {
    setEditingTransaction(transaction);
    setFormType(transaction.type);
  }

  function handleDelete(id) {
    const confirmed = window.confirm("Eliminar este movimiento?");
    if (!confirmed) return;

    const nextTransactions = deleteTransaction(id);
    setTransactions(nextTransactions);

    if (editingTransaction?.id === id) {
      closeForm();
    }
  }

  function handleFiltersChange(nextFilters) {
    setFilters(nextFilters);
  }

  function handleClearFilters() {
    setFilters({
      month: getCurrentMonth(),
      type: "",
      category: "",
      account_id: "",
    });
  }

  function handleRecurringChange() {
    applyDueRecurringExpenses();
    refreshTransactions();
  }

  function handleCreateGoal(payload) {
    setGoals(createSavingsGoal(payload));
  }

  function handleUpdateGoal(id, payload) {
    setGoals(updateSavingsGoal(id, payload));
  }

  function handleDeleteGoal(id) {
    const confirmed = window.confirm("Eliminar esta meta de ahorro?");
    if (!confirmed) return;

    setGoals(deleteSavingsGoal(id));
  }

  return (
    <main className="expenses-page">
      <div className="expenses-page__inner">
        <ExpensesDashboard
          summary={summary}
          month={filters.month}
          onQuickAdd={openCreateForm}
        />

        <BudgetAlerts transactions={transactions} />

        <div className="expenses-workspace">
          <AccountsSummary transactions={transactions} accounts={accounts} />

          <ExpensesRecentList
            rows={recentTransactions}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onQuickAdd={openCreateForm}
          />

          <section className="expenses-panel" id="movimientos">
            <div className="expenses-panel__header">
              <div>
                <span className="expenses-kicker">Control</span>
                <h2>Movimientos</h2>
                <p>Filtra, edita o elimina registros del mes seleccionado.</p>
              </div>
            </div>

            <ExpensesFilters
              filters={filters}
              categoryOptions={categoryOptions}
              accountOptions={accounts}
              onChange={handleFiltersChange}
              onClear={handleClearFilters}
            />

            <ExpensesTable
              rows={filteredTransactions}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </section>

          <RecurringExpenses onChange={handleRecurringChange} />

          <SavingsGoals
            goals={goals}
            onCreateGoal={handleCreateGoal}
            onUpdateGoal={handleUpdateGoal}
            onDeleteGoal={handleDeleteGoal}
          />

          <section className="expenses-panel" id="reportes">
            <div className="expenses-panel__header">
              <div>
                <span className="expenses-kicker">Lectura rapida</span>
                <h2>Reporte basico</h2>
                <p>
                  Un resumen directo para revisar volumen, categoria principal y
                  estado del mes.
                </p>
              </div>
            </div>

            <div className="report-grid">
              <article>
                <span>Total registrado</span>
                <strong>{summary.totalTransactions}</strong>
              </article>

              <article>
                <span>Categoria con mas gasto</span>
                <strong>{summary.topCategory}</strong>
              </article>

              <article>
                <span>Estado del mes</span>
                <strong>{summary.balance >= 0 ? "Estable" : "En rojo"}</strong>
              </article>
            </div>
          </section>

          <DataExport
            transactions={transactions}
            accounts={accounts}
            goals={goals}
          />
        </div>
      </div>

      {formType && (
        <div className="finance-modal" role="dialog" aria-modal="true">
          <div className="finance-modal__panel">
            <ExpensesForm
              editingTransaction={editingTransaction}
              initialType={formType}
              accounts={accounts}
              onSave={handleSave}
              onCancelEdit={closeForm}
              onClose={closeForm}
            />
          </div>
        </div>
      )}
    </main>
  );
}
