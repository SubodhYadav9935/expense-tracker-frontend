import { createContext, useContext, useState, useCallback } from 'react';
import { authService } from '../services/authService';

/**
 * AuthContext.jsx
 * ────────────────
 * Provides authentication state globally.
 *
 * Stored in localStorage:
 *   et_token → JWT string
 *   et_user  → serialized UserResponse JSON
 *
 * Exposes:
 *   user        → current UserResponse or null
 *   token       → JWT string or null
 *   isAuth      → boolean
 *   login()     → calls login API, stores token + user
 *   register()  → calls register API, stores token + user
 *   logout()    → clears storage, resets state
 */

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('et_token'));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('et_user');
    return stored ? JSON.parse(stored) : null;
  });

  const _persist = (authData) => {
    const { token: t, user: u } = authData.data;
    localStorage.setItem('et_token', t);
    localStorage.setItem('et_user', JSON.stringify(u));
    setToken(t);
    setUser(u);
  };

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    _persist(data);
    return data;
  }, []);

  const register = useCallback(async (credentials) => {
    const data = await authService.register(credentials);
    _persist(data);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // ignore — still clear client-side
    }
    localStorage.removeItem('et_token');
    localStorage.removeItem('et_user');
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    localStorage.setItem('et_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuth: !!token,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Custom hook — throws if used outside AuthProvider */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
