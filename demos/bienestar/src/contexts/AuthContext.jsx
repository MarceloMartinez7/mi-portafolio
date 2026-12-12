import { AuthContext } from './AuthContext';
const value = Object.freeze({ user: null, profile: null, role: null, loading: false, profileError: '', signOut: async () => {}, refreshProfile: async () => {} });
export function AuthProvider({ children }) { return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>; }
