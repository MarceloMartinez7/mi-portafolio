import {
  STORAGE_KEY, BUDGETS_STORAGE_KEY, ACCOUNTS_STORAGE_KEY,
  SAVINGS_GOALS_STORAGE_KEY, RECURRING_STORAGE_KEY,
} from './features/expenses/expenses.constants';

const SEED_KEY = 'portfolio-finance-demo-seeded-v1';
const dateFor = (offset, day) => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1 + offset).padStart(2, '0')}-${String(Math.min(day, date.getDate())).padStart(2, '0')}`;
};

export function seedDemo(force = false) {
  if (!force && localStorage.getItem(SEED_KEY)) return;
  const month = new Date().toISOString().slice(0, 7);
  const rows = [
    ['income', 'Salario de ejemplo', 'Salario', 18500, 'bank', 1],
    ['income', 'Diseño de un sitio de ejemplo', 'Trabajo freelance', 4200, 'bank', 3],
    ['expense', 'Compra semanal de alimentos', 'Comida', 1650, 'cash', 4],
    ['expense', 'Servicio de energía', 'Servicios', 820, 'bank', 5],
    ['expense', 'Transporte del mes', 'Transporte', 650, 'cash', 6],
    ['expense', 'Materiales de estudio', 'Educación', 480, 'bank', 7],
    ['expense', 'Salida de fin de semana', 'Entretenimiento', 550, 'cash', 8],
    ['expense', 'Productos para el hogar', 'Hogar', 720, 'bank', 9],
    ['expense', 'Frutas y verduras', 'Comida', 430, 'cash', 10],
    ['expense', 'Suscripción de estudio', 'Educación', 350, 'bank', 11],
  ].map(([type, description, category, amount, account_id, day], index) => ({
    id: `demo-movement-${index}`, type, description, category, amount, account_id,
    transaction_date: dateFor(0, day), payment_method: account_id === 'cash' ? 'Efectivo' : 'Transferencia',
    notes: 'Registro ficticio para explorar la demostración.', created_at: new Date().toISOString(),
  }));
  const budgets = [
    { id: 'demo-budget-1', month, category: 'Comida', amount: 2500 },
    { id: 'demo-budget-2', month, category: 'Transporte', amount: 1000 },
    { id: 'demo-budget-3', month, category: 'Educación', amount: 1500 },
  ];
  const accounts = [
    { id: 'cash', name: 'Efectivo', type: 'cash', initialBalance: 3200 },
    { id: 'bank', name: 'Cuenta principal', type: 'bank', initialBalance: 8500 },
    { id: 'mobile-wallet', name: 'Billetera móvil', type: 'wallet', initialBalance: 1200 },
    { id: 'savings', name: 'Ahorro', type: 'savings', initialBalance: 6000 },
  ];
  const goals = [
    { id: 'demo-goal-1', name: 'Fondo de emergencias', targetAmount: 30000, currentAmount: 12500, deadline: '', notes: 'Meta de ejemplo.' },
    { id: 'demo-goal-2', name: 'Equipo de estudio', targetAmount: 18000, currentAmount: 6200, deadline: '', notes: 'Meta de ejemplo.' },
  ];
  const future = new Date(); future.setMonth(future.getMonth() + 1);
  const recurring = [{ id: 'demo-recurring-1', type: 'expense', description: 'Servicio de internet de ejemplo', amount: 750, category: 'Servicios', paymentMethod: 'Transferencia', frequency: 'monthly', nextDate: future.toISOString().slice(0, 10), active: true }];
  [[STORAGE_KEY, rows], [BUDGETS_STORAGE_KEY, budgets], [ACCOUNTS_STORAGE_KEY, accounts], [SAVINGS_GOALS_STORAGE_KEY, goals], [RECURRING_STORAGE_KEY, recurring]].forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value)));
  localStorage.setItem(SEED_KEY, '1');
}
