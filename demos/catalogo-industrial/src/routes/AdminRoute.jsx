import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute({ children }) {
  const { loading, user, role } = useAuth();

  // Espera sesión + rol
  if (loading) return null;

  if (!user) return <Navigate to="/admin" replace />;

  // Si el usuario existe pero el rol todavía no cargó, NO redirijas aún
  if (role == null) return null;

  if (role !== "admin") return <Navigate to="/" replace />;

  return children;
}
