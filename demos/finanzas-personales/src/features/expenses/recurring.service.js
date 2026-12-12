import {
  STORAGE_KEY,
  RECURRING_STORAGE_KEY,
} from "./expenses.constants";

function safeParse(value, fallback = []) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

function generateId() {
  const randomId =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);

  return `${Date.now()}-${randomId}`;
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function addMonthsSafe(dateString, months) {
  const date = new Date(`${dateString}T00:00:00`);
  const originalDay = date.getDate();

  date.setMonth(date.getMonth() + months);

  if (date.getDate() !== originalDay) {
    date.setDate(0);
  }

  return date.toISOString().slice(0, 10);
}

function getNextDate(dateString, frequency) {
  if (frequency === "weekly") return addDays(dateString, 7);
  if (frequency === "biweekly") return addDays(dateString, 15);
  if (frequency === "monthly") return addMonthsSafe(dateString, 1);
  if (frequency === "yearly") return addMonthsSafe(dateString, 12);

  return addMonthsSafe(dateString, 1);
}

export function getRecurringExpenses() {
  return safeParse(localStorage.getItem(RECURRING_STORAGE_KEY));
}

export function saveRecurringExpenses(rows) {
  localStorage.setItem(RECURRING_STORAGE_KEY, JSON.stringify(rows));
}

export function createRecurringExpense(payload) {
  const rows = getRecurringExpenses();

  const newRow = {
    id: generateId(),
    type: payload.type || "expense",
    description: payload.description?.trim() || "",
    amount: Number(payload.amount) || 0,
    category: payload.category || "",
    paymentMethod: payload.paymentMethod || "",
    frequency: payload.frequency || "monthly",
    nextDate: payload.nextDate || getTodayISO(),
    active: true,
    createdAt: new Date().toISOString(),
  };

  saveRecurringExpenses([newRow, ...rows]);

  return newRow;
}

export function updateRecurringExpense(id, payload) {
  const rows = getRecurringExpenses();

  const updatedRows = rows.map((row) =>
    row.id === id
      ? {
          ...row,
          ...payload,
          amount: Number(payload.amount) || 0,
          updatedAt: new Date().toISOString(),
        }
      : row
  );

  saveRecurringExpenses(updatedRows);

  return updatedRows;
}

export function deleteRecurringExpense(id) {
  const rows = getRecurringExpenses();

  const filteredRows = rows.filter((row) => row.id !== id);

  saveRecurringExpenses(filteredRows);

  return filteredRows;
}

export function toggleRecurringExpense(id) {
  const rows = getRecurringExpenses();

  const updatedRows = rows.map((row) =>
    row.id === id
      ? {
          ...row,
          active: !row.active,
          updatedAt: new Date().toISOString(),
        }
      : row
  );

  saveRecurringExpenses(updatedRows);

  return updatedRows;
}

export function applyDueRecurringExpenses() {
  const today = getTodayISO();

  const transactions = safeParse(localStorage.getItem(STORAGE_KEY));
  const recurringRows = getRecurringExpenses();

  let createdCount = 0;

  const generatedTransactions = [];

  const updatedRecurringRows = recurringRows.map((row) => {
    if (!row.active || !row.nextDate) return row;

    let nextDate = row.nextDate;
    const generatedDates = [];

    while (nextDate <= today) {
      generatedDates.push(nextDate);
      nextDate = getNextDate(nextDate, row.frequency);
    }

    if (generatedDates.length === 0) return row;

    generatedDates.forEach((date) => {
      const alreadyExists = transactions.some(
        (transaction) =>
          transaction.recurringId === row.id &&
          transaction.transaction_date === date
      );

      if (alreadyExists) return;

      generatedTransactions.push({
        id: generateId(),
        type: row.type || "expense",
        description: row.description,
        amount: Number(row.amount) || 0,
        category: row.category,
        paymentMethod: row.paymentMethod,
        transaction_date: date,
        recurringId: row.id,
        isRecurring: true,
        createdAt: new Date().toISOString(),
      });

      createdCount += 1;
    });

    return {
      ...row,
      nextDate,
      updatedAt: new Date().toISOString(),
    };
  });

  const nextTransactions = [...generatedTransactions, ...transactions];

  if (generatedTransactions.length > 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTransactions));
  }

  saveRecurringExpenses(updatedRecurringRows);

  return {
    createdCount,
    transactions: nextTransactions,
    recurringRows: updatedRecurringRows,
  };
}