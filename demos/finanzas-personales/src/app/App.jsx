import AppLayout from "../components/layout/AppLayout.jsx";
import ExpensesPage from "../features/expenses/ExpensesPage.jsx";

export default function App() {
  return (
    <AppLayout>
      <ExpensesPage />
    </AppLayout>
  );
}