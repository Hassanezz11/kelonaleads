import { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = authService.getStoredUser();
    if (!storedUser) {
      setLoading(false);
      return;
    }

    // Show the cached snapshot immediately, but always re-verify against the
    // server — a role/permission change made after this device last logged
    // in should take effect without forcing a manual logout/login.
    setUser(storedUser);
    authService
      .getCurrentUser()
      .then((freshUser) => {
        setUser(freshUser);
        localStorage.setItem('user', JSON.stringify(freshUser));
      })
      .catch(() => {
        // Token invalid/expired — api.js's 401 interceptor already clears
        // storage and redirects to /login in this case.
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    if (data.mfa_required) {
      return data;
    }
    setUser(data.user);
    return data;
  };

  const verifyMfa = async (payload) => {
    const data = await authService.verifyMfa(payload);
    setUser(data.user);
    return data;
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    // Pending accounts get no token/user back — nothing to log in as yet.
    if (!data.pending_approval) {
      setUser(data.user);
    }
    return data;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const role = user?.role ?? null;

  const value = {
    user,
    login,
    verifyMfa,
    register,
    logout,
    loading,
    isAuthenticated: !!user,
    role,
    isOwner: role === 'owner',
    isAdmin: role === 'admin',
    isManager: role === 'manager',
    isCommercial: role === 'commercial',
    isViewer: role === 'viewer',
    canViewAllData: role === 'owner' || role === 'admin' || role === 'manager',
    canManageUsers: role === 'owner' || role === 'admin',
    isReadOnly: role === 'viewer',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
