import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import apiClient, { getStoredToken, setStoredToken } from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [enrolledCount, setEnrolledCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    try {
      const res = await apiClient.get(ENDPOINTS.AUTH.ME);
      setUser(res.data.data.user);
      setEnrolledCount(res.data.data.enrolledCount || 0);
      return res.data.data.user;
    } catch {
      if (token) setStoredToken(null);
      setUser(null);
      setEnrolledCount(0);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const res = await apiClient.post(ENDPOINTS.AUTH.LOGIN, { email, password });
    const { user: loggedInUser, token } = res.data.data;
    setStoredToken(token);
    setUser(loggedInUser);
    refreshUser();
    return loggedInUser;
  };

  const register = async (name, email, password) => {
    const res = await apiClient.post(ENDPOINTS.AUTH.REGISTER, { name, email, password });
    const { user: newUser, token } = res.data.data;
    setStoredToken(token);
    setUser(newUser);
    setEnrolledCount(0);
    return newUser;
  };

  const logout = async () => {
    try {
      await apiClient.post(ENDPOINTS.AUTH.LOGOUT);
    } catch {
      // Clear local session even if request fails
    }
    setStoredToken(null);
    setUser(null);
    setEnrolledCount(0);
  };

  const value = {
    user,
    enrolledCount,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'ADMIN',
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
