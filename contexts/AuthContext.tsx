
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { mockLogin, mockLogout, mockSignup } from '../services/mockAuth';
import { saveUser } from '../services/storage';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pw: string) => Promise<void>;
  signup: (email: string, pw: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check local storage for persisted session
    const storedUser = localStorage.getItem('playo_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, pw: string) => {
    setIsLoading(true);
    try {
      const user = await mockLogin(email, pw);
      setUser(user);
      localStorage.setItem('playo_user', JSON.stringify(user));
      saveUser(user); // Ensure in DB
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (email: string, pw: string, name: string) => {
    setIsLoading(true);
    try {
      const user = await mockSignup(email, pw, name);
      setUser(user);
      localStorage.setItem('playo_user', JSON.stringify(user));
      saveUser(user); // Ensure in DB
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    await mockLogout();
    setUser(null);
    localStorage.removeItem('playo_user');
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated: !!user, 
      isLoading, 
      login, 
      signup, 
      logout 
    }}>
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
