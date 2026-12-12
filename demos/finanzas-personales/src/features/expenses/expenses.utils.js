import { DEFAULT_ACCOUNT_ID } from "./expenses.constants";

export function formatCurrency(value) {
  return new Intl.NumberFormat("es-NI", {
    style: "currency",
    currency: "NIO",
    minimumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export function getToday() {
  return new Date().toISOString().slice(0, 10);
}

export function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export function getTransactionMonth(transactionDate) {
  return transactionDate?.slice(0, 7);
}

export function filterTransactions(transactions, filters) {
  return transactions.filter((transaction) => {
    const matchMonth =
      !filters.month ||
      getTransactionMonth(transaction.transaction_date) === filters.month;

    const matchType = !filters.type || transaction.type === filters.type;

    const matchCategory =
      !filters.category || transaction.category === filters.category;

    const matchAccount =
      !filters.account_id ||
      (transaction.account_id || DEFAULT_ACCOUNT_ID) === filters.account_id;

    return matchMonth && matchType && matchCategory && matchAccount;
  });
}

export function getMonthlySummary(transactions, month) {
  const monthTransactions = transactions.filter(
    (transaction) => getTransactionMonth(transaction.transaction_date) === month
  );

  const income = monthTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const expenses = monthTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const balance = income - expenses;

  const expensesByCategory = monthTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((acc, transaction) => {
      acc[transaction.category] =
        (acc[transaction.category] || 0) + Number(transaction.amount);

      return acc;
    }, {});

  const topCategory =
    Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    "Sin datos";

  return {
    income,
    expenses,
    balance,
    topCategory,
    totalTransactions: monthTransactions.length,
  };
}

export function getAccountSummary(transactions, accounts) {
  return accounts.map((account) => {
    const accountTransactions = transactions.filter(
      (transaction) =>
        (transaction.account_id || DEFAULT_ACCOUNT_ID) === account.id
    );

    const income = accountTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + Number(transaction.amount), 0);

    const expenses = accountTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + Number(transaction.amount), 0);

    const initialBalance = Number(account.initialBalance) || 0;
    const balance = initialBalance + income - expenses;

    return {
      ...account,
      income,
      expenses,
      balance,
      totalTransactions: accountTransactions.length,
    };
  });
}

export function getAccountName(accounts, accountId) {
  return (
    accounts.find((account) => account.id === accountId)?.name ||
    "Cuenta no definida"
  );
}

export function getMonthlyBudgetReport(transactions, budgets, month) {
  const monthExpenses = transactions.filter(
    (transaction) =>
      transaction.type === "expense" &&
      getTransactionMonth(transaction.transaction_date) === month
  );

  const normalizedBudgets = Array.isArray(budgets)
    ? budgets
    : Object.entries(budgets || {}).map(([category, amount]) => ({
        category,
        amount,
        month,
      }));

  const monthBudgets = normalizedBudgets.filter(
    (budget) => !budget.month || budget.month === month
  );

  const expensesByCategory = monthExpenses.reduce((acc, transaction) => {
    acc[transaction.category] =
      (acc[transaction.category] || 0) + Number(transaction.amount);

    return acc;
  }, {});

  const rows = monthBudgets.map((budget) => {
    const spent = expensesByCategory[budget.category] || 0;
    const amount = Number(budget.amount) || 0;
    const remaining = amount - spent;
    const percentage = amount > 0 ? Math.min((spent / amount) * 100, 999) : 0;

    let status = "safe";

    if (percentage >= 100) {
      status = "danger";
    } else if (percentage >= 80) {
      status = "warning";
    }

    return {
      ...budget,
      spent,
      remaining,
      percentage,
      status,
    };
  });

  const totalBudget = rows.reduce(
    (total, budget) => total + Number(budget.amount),
    0
  );

  const totalSpent = rows.reduce(
    (total, budget) => total + Number(budget.spent),
    0
  );

  const totalRemaining = totalBudget - totalSpent;

  const totalPercentage =
    totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 999) : 0;

  return {
    rows,
    totalBudget,
    totalSpent,
    totalRemaining,
    totalPercentage,
  };
}