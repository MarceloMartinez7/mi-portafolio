import { BUDGETS_STORAGE_KEY } from "./expenses.constants";

function safeParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

function createId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getBudgets() {
  const stored = localStorage.getItem(BUDGETS_STORAGE_KEY);
  const budgets = safeParse(stored);

  return Array.isArray(budgets) ? budgets : [];
}

export function saveBudgets(budgets) {
  localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(budgets));
}

export function saveMonthlyBudget(payload) {
  const budgets = getBudgets();

  const month = payload.month;
  const category = payload.category;
  const amount = Number(payload.amount);

  const existingBudget = budgets.find(
    (budget) => budget.month === month && budget.category === category
  );

  let nextBudgets;

  if (existingBudget) {
    nextBudgets = budgets.map((budget) => {
      if (budget.id !== existingBudget.id) return budget;

      return {
        ...budget,
        amount,
        updated_at: new Date().toISOString(),
      };
    });
  } else {
    const newBudget = {
      id: createId(),
      month,
      category,
      amount,
      created_at: new Date().toISOString(),
    };

    nextBudgets = [newBudget, ...budgets];
  }

  saveBudgets(nextBudgets);

  return nextBudgets;
}

export function deleteMonthlyBudget(id) {
  const budgets = getBudgets();
  const nextBudgets = budgets.filter((budget) => budget.id !== id);

  saveBudgets(nextBudgets);

  return nextBudgets;
}