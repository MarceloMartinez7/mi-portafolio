export const STORAGE_KEY = "portfolio-finance-demo-transactions";
export const BUDGETS_STORAGE_KEY = "portfolio-finance-demo-budgets";
export const RECURRING_STORAGE_KEY = "portfolio-finance-demo-recurring-expenses";
export const ACCOUNTS_STORAGE_KEY = "portfolio-finance-demo-accounts";
export const SAVINGS_GOALS_STORAGE_KEY = "portfolio-finance-demo-savings-goals";

export const TRANSACTION_TYPES = [
  { value: "income", label: "Ingreso" },
  { value: "expense", label: "Gasto" },
];

export const EXPENSE_CATEGORIES = [
  "Comida",
  "Transporte",
  "Servicios",
  "Salud",
  "Educación",
  "Entretenimiento",
  "Compras",
  "Hogar",
  "Deudas",
  "Otros gastos",
];

export const INCOME_CATEGORIES = [
  "Salario",
  "Trabajo freelance",
  "Negocio",
  "Venta",
  "Reembolso",
  "Regalo",
  "Intereses",
  "Otros ingresos",
];

export const CATEGORY_OPTIONS = {
  income: INCOME_CATEGORIES,
  expense: EXPENSE_CATEGORIES,
};

export const DEFAULT_CATEGORIES = EXPENSE_CATEGORIES;

export const PAYMENT_METHODS = [
  "Efectivo",
  "Tarjeta",
  "Transferencia",
  "Otro",
];

export const DEFAULT_ACCOUNT_ID = "cash";

export const DEFAULT_ACCOUNTS = [
  {
    id: "cash",
    name: "Efectivo",
    type: "cash",
    initialBalance: 0,
  },
  {
    id: "bank",
    name: "Banco",
    type: "bank",
    initialBalance: 0,
  },
  {
    id: "mobile-wallet",
    name: "Billetera móvil",
    type: "wallet",
    initialBalance: 0,
  },
  {
    id: "savings",
    name: "Ahorro",
    type: "savings",
    initialBalance: 0,
  },
];

export const RECURRENCE_OPTIONS = [
  { value: "weekly", label: "Semanal" },
  { value: "biweekly", label: "Quincenal" },
  { value: "monthly", label: "Mensual" },
  { value: "yearly", label: "Anual" },
];

export const BUDGET_WARNING_PERCENT = 80;
