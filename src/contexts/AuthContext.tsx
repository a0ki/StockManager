'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, UpdateUserData } from '@/types/user';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (data: UpdateUserData) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      const { default: api } = await import('@/lib/api');
      const response = await api.getMe();
      
      if (response.success && response.data) {
        setUser(response.data.user);
      } else {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const { default: api } = await import('@/lib/api');
      const response = await api.login(email, password);

      if (response.success && response.data) {
        localStorage.setItem('token', response.data.token);
        setUser(response.data.user);
        return { success: true };
      } else {
        return { success: false, error: response.message || 'Login failed' };
      }
    } catch (error: any) {
      return { success: false, error: error.message || 'Network error' };
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const { default: api } = await import('@/lib/api');
      const response = await api.register(name, email, password);

      if (response.success && response.data) {
        localStorage.setItem('token', response.data.token);
        setUser(response.data.user);
        return { success: true };
      } else {
        return { success: false, error: response.message || 'Registration failed' };
      }
    } catch (error: any) {
      return { success: false, error: error.message || 'Network error' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateProfile = async (data: UpdateUserData) => {
    try {
      const { default: api } = await import('@/lib/api');
      
      if (data.newPassword && data.currentPassword) {
        // Alterar senha
        const response = await api.changePassword(data.currentPassword, data.newPassword);
        if (response.success) {
          return { success: true };
        } else {
          return { success: false, error: response.message || 'Password change failed' };
        }
      } else {
        // Atualizar perfil
        const profileData: { name?: string; email?: string } = {};
        if (data.name) profileData.name = data.name;
        if (data.email) profileData.email = data.email;
        
        const response = await api.updateProfile(profileData);
        if (response.success && response.data) {
          setUser(response.data.user);
          return { success: true };
        } else {
          return { success: false, error: response.message || 'Update failed' };
        }
      }
    } catch (error: any) {
      return { success: false, error: error.message || 'Network error' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 