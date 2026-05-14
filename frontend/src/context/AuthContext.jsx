import { createContext, useContext, useState, useEffect } from 'react';
import { login as loginService, register as registerService, getProfile } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('auth_token'));
  const [loading, setLoading] = useState(true);

  // Load user on mount if token exists
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const response = await getProfile();
          if (response.success) {
            setUser(response.data.user);
          }
        } catch (error) {
          console.error('Failed to load user:', error);
          logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, [token]);

  const login = async (email, password) => {
    const response = await loginService(email, password);
    
    if (response.success) {
      const { user, token } = response.data;
      setUser(user);
      setToken(token);
      localStorage.setItem('auth_token', token);
      return { success: true };
    }
    
    return { success: false, message: response.message };
  };

  const register = async (name, email, password) => {
    const response = await registerService(name, email, password);
    
    if (response.success) {
      const { user, token } = response.data;
      setUser(user);
      setToken(token);
      localStorage.setItem('auth_token', token);
      return { success: true };
    }
    
    return { success: false, message: response.message };
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('auth_token');
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
