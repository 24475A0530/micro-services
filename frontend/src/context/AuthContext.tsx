import React, { createContext, useContext, useState } from 'react';
import { User, UserRole } from '../types';
import { ApiService } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>({
    userId: 'usr_cust_001',
    email: 'customer@omniflex.io',
    role: UserRole.CUSTOMER,
    permissions: ['read:catalog', 'create:order']
  });
  const [token, setToken] = useState<string | null>('jwt_mock_initial_session');

  const login = async (email: string, pass: string) => {
    const res = await ApiService.login(email, pass);
    setUser(res.user);
    setToken(res.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  const switchRole = (role: UserRole) => {
    if (!user) return;
    setUser({
      ...user,
      role,
      permissions: role === UserRole.ADMIN ? ['*'] : ['read:catalog', 'create:order']
    });
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
