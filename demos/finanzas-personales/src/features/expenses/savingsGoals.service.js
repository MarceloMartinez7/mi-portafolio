import { SAVINGS_GOALS_STORAGE_KEY } from "./expenses.constants";

function safeParse(value, fallback = []) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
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

function normalizeGoal(goal) {
  return {
    ...goal,
    targetAmount: Number(goal.targetAmount) || 0,
    currentAmount: Number(goal.currentAmount) || 0,
  };
}

export function getSavingsGoals() {
  return safeParse(localStorage.getItem(SAVINGS_GOALS_STORAGE_KEY)).map(
    normalizeGoal
  );
}

export function saveSavingsGoals(goals) {
  localStorage.setItem(SAVINGS_GOALS_STORAGE_KEY, JSON.stringify(goals));
}

export function createSavingsGoal(payload) {
  const goals = getSavingsGoals();

  const newGoal = normalizeGoal({
    id: createId(),
    name: payload.name.trim(),
    targetAmount: payload.targetAmount,
    currentAmount: payload.currentAmount,
    deadline: payload.deadline || "",
    notes: payload.notes?.trim() || "",
    createdAt: new Date().toISOString(),
  });

  const nextGoals = [newGoal, ...goals];
  saveSavingsGoals(nextGoals);

  return nextGoals;
}

export function updateSavingsGoal(id, payload) {
  const goals = getSavingsGoals();

  const nextGoals = goals.map((goal) => {
    if (goal.id !== id) return goal;

    return normalizeGoal({
      ...goal,
      name: payload.name.trim(),
      targetAmount: payload.targetAmount,
      currentAmount: payload.currentAmount,
      deadline: payload.deadline || "",
      notes: payload.notes?.trim() || "",
      updatedAt: new Date().toISOString(),
    });
  });

  saveSavingsGoals(nextGoals);

  return nextGoals;
}

export function deleteSavingsGoal(id) {
  const goals = getSavingsGoals();
  const nextGoals = goals.filter((goal) => goal.id !== id);

  saveSavingsGoals(nextGoals);

  return nextGoals;
}
