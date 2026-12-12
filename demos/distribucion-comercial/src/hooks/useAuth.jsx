// src/hooks/useAuth.jsx
import { useContext } from 'react';
import AuthContext from '../context/AuthContextValue';

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  return ctx;
};
