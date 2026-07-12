import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

interface AuthContextType {
  user: any | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<any>;
  logout: () => void;
  registerUser: (email: string, name: string, password: string, roleId: number) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('careerhub_access_token');
      if (storedToken) {
        setToken(storedToken);
        try {
          const userData = await api.get('/auth/me');
          setUser(userData);
          localStorage.setItem('careerhub_current_user', JSON.stringify(userData));
        } catch (error) {
          console.error('Failed to restore session', error);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      // OAuth2 request formatting
      const params = new URLSearchParams();
      params.append('username', email);
      params.append('password', password);
      
      const res = await api.post('/auth/login', params);
      localStorage.setItem('careerhub_access_token', res.access_token);
      setToken(res.access_token);
      
      const userData = await api.get('/auth/me');
      setUser(userData);
      localStorage.setItem('careerhub_current_user', JSON.stringify(userData));
      return userData;
    } catch (err) {
      setLoading(false);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // Ignore network errors on logout
    }
    localStorage.removeItem('careerhub_access_token');
    localStorage.removeItem('careerhub_current_user');
    setToken(null);
    setUser(null);
  };

  const registerUser = async (email: string, name: string, password: string, roleId: number) => {
    setLoading(true);
    try {
      await api.post('/auth/register', { email, name, password, role_id: roleId });
    } catch (err) {
      setLoading(false);
      throw err;
    }
    setLoading(false);
  };

  const refreshUser = async () => {
    try {
      const userData = await api.get('/auth/me');
      setUser(userData);
    } catch (error) {
      console.error('Failed to refresh user', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, registerUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
