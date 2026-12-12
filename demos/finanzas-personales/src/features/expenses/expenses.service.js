import {
  ACCOUNTS_STORAGE_KEY,
  BUDGETS_STORAGE_KEY,
  BUDGET_WARNING_PERCENT,
  DEFAULT_ACCOUNT_ID,
  DEFAULT_ACCOUNTS,
  STORAGE_KEY,
} from "./expenses.constants";

function safeParse(value, fallback = []) {
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function createId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeTransaction(transaction) {
  return {
    ...transaction,
    account_id: transaction.account_id || DEFAULT_ACCOUNT_ID,
  };
}

export function getTransactions() {
  const stored = localStorage.getItem(STORAGE_KEY);
  const transactions = safeParse(stored, []);

  return Array.isArray(transactions)
    ? transactions.map(normalizeTransaction)
    : [];
}

export function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

export function createTransaction(payload) {
  const transactions = getTransactions();

  const newTransaction = {
    id: createId(),
    type: payload.type,
    description: payload.description.trim(),
    category: payload.category,
    amount: Number(payload.amount),
    payment_method: payload.payment_method,
    account_id: payload.account_id || DEFAULT_ACCOUNT_ID,
    transaction_date: payload.transaction_date,
    notes: payload.notes?.trim() || "",
    created_at: new Date().toISOString(),
  };

  const nextTransactions = [newTransaction, ...transactions];
  saveTransactions(nextTransactions);

  return nextTransactions;
}

export function updateTransaction(id, payload) {
  const transactions = getTransactions();

  const nextTransactions = transactions.map((transaction) => {
    if (transaction.id !== id) return transaction;

    return {
      ...transaction,
      type: payload.type,
      description: payload.description.trim(),
      category: payload.category,
      amount: Number(payload.amount),
      payment_method: payload.payment_method,
      account_id: payload.account_id || DEFAULT_ACCOUNT_ID,
      transaction_date: payload.transaction_date,
      notes: payload.notes?.trim() || "",
    };
  });

  saveTransactions(nextTransactions);

  return nextTransactions;
}

export function deleteTransaction(id) {
  const transactions = getTransactions();

  const nextTransactions = transactions.filter(
    (transaction) => transaction.id !== id
  );

  saveTransactions(nextTransactions);

  return nextTransactions;
}

export function getAccounts() {
  const stored = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
  const parsed = safeParse(stored, null);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return DEFAULT_ACCOUNTS;
  }

  const mergedAccounts = [...parsed];

  DEFAULT_ACCOUNTS.forEach((defaultAccount) => {
    const exists = mergedAccounts.some(
      (account) => account.id === defaultAccount.id
    );

    if (!exists) {
      mergedAccounts.push(defaultAccount);
    }
  });

  return mergedAccounts;
}

export function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
}

export function getBudgets() {
  const stored = localStorage.getItem(BUDGETS_STORAGE_KEY);
  const parsed = safeParse(stored, {});

  return parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? parsed
    : {};
}

export function saveBudgets(budgets) {
  localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(budgets));
}

export function getCurrentMonthKey(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

export function getMonthlyExpenseTotals(
  transactions,
  monthKey = getCurrentMonthKey()
) {
  return transactions.reduce((totals, transaction) => {
    if (transaction.type !== "expense") return totals;
    if (!transaction.transaction_date?.startsWith(monthKey)) return totals;

    const category = transaction.category || "Sin categoría";
    const amount = Number(transaction.amount) || 0;

    totals[category] = (totals[category] || 0) + amount;

    return totals;
  }, {});
}

export function buildBudgetAlerts(transactions, budgets) {
  const monthlyTotals = getMonthlyExpenseTotals(transactions);

  return Object.entries(budgets)
    .map(([category, budget]) => {
      const limit = Number(budget) || 0;
      const spent = monthlyTotals[category] || 0;
      const percent = limit > 0 ? Math.round((spent / limit) * 100) : 0;

      let status = "ok";

      if (percent >= 100) {
        status = "danger";
      } else if (percent >= BUDGET_WARNING_PERCENT) {
        status = "warning";
      }

      return {
        category,
        limit,
        spent,
        percent,
        status,
      };
    })
    .filter((item) => item.limit > 0)
    .sort((a, b) => b.percent - a.percent);
}