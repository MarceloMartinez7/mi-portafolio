import { createContext, useContext } from 'react';
import { demoProfile } from '../../../demoStore';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const user = { id: demoProfile.id, email: demoProfile.email };
  const value = { session: { user }, user, profile: demoProfile, role: 'administrador', loading: false, isAuthenticated: true, isAdmin: true, isReceptionist: false, signIn: async () => ({ user }), signOut: async () => {} };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
