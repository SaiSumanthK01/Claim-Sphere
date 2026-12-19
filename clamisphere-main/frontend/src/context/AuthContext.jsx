import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, unwrap } from '../api/client';
const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('claimsphere_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('claimsphere_token'));
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (token && !user) {
      setLoading(true);
      api
        .get('/auth/me')
        .then((res) => {
          const u = unwrap(res);
          setUser(u);
          localStorage.setItem('claimsphere_user', JSON.stringify(u));
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    }
  }, [token]);
  const persistSession = (auth) => {
    localStorage.setItem('claimsphere_token', auth.token);
    localStorage.setItem('claimsphere_user', JSON.stringify(auth.user));
    setToken(auth.token);
    setUser(auth.user);
    return auth.user;
  };
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return persistSession(unwrap(res));
  };
  const registerPatient = async (payload) => {
    const res = await api.post('/auth/register/patient', payload);
    return persistSession(unwrap(res));
  };
  const registerHospital = async (payload) => {
    const res = await api.post('/auth/register/hospital', payload);
    return persistSession(unwrap(res));
  };
  const logout = () => {
    localStorage.removeItem('claimsphere_token');
    localStorage.removeItem('claimsphere_user');
    setToken(null);
    setUser(null);
  };
  const hasRole = (role) => Boolean(user?.roles?.includes(role));
  const defaultHomeRoute = (targetUser = user) => {
    const roles = targetUser?.roles || [];
    if (roles.includes('ROLE_ADMIN'))
      return '/admin/dashboard';
    if (roles.includes('ROLE_REVIEWER'))
      return '/reviewer/dashboard';
    if (roles.includes('ROLE_HOSPITAL'))
      return '/hospital/dashboard';
    return '/patient/dashboard';
  };
  return (<AuthContext.Provider value={{ user, token, loading, login, registerPatient, registerHospital, logout, hasRole, defaultHomeRoute }}>
    {children}
  </AuthContext.Provider>);
};
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx)
    throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
