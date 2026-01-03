'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/lib/types';
import { authAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in on mount
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      console.log('Attempting login with:', { email, password });
      const response = await authAPI.login(email, password);
      console.log('Login response:', response.data);
      
      // Validate response structure
      if (!response.data || !response.data.data) {
        console.error('Invalid response structure:', response.data);
        throw new Error('সার্ভার থেকে ভুল response এসেছে।');
      }
      
      // Handle the correct API response structure
      const { data } = response.data;
      
      if (!data.token || !data.user) {
        console.error('Missing token or user in response:', data);
        throw new Error('লগইন তথ্য পাওয়া যায়নি।');
      }
      
      const { token, user } = data;
      
      console.log('Extracted token:', token);
      console.log('Extracted user:', user);

      // Only update state and redirect if we have valid token and user
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setToken(token);
      setUser(user);
      
      // Small delay to ensure state is updated before redirect
      setTimeout(() => {
        router.push('/dashboard');
      }, 100);
      
    } catch (error) {
      console.error('Login error caught:', error);
      
      // Clear any partial state that might have been set
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
      
      // Provide better error messages in Bengali
      let errorMessage = 'লগইন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।';
      
      // Type guard for axios error
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { status: number; data?: { message?: string } }; request?: unknown };
        console.log('Error response:', axiosError.response?.data);
        
        if (axiosError.response) {
          const status = axiosError.response.status;
          const apiMessage = axiosError.response?.data?.message;
          
          if (status === 401) {
            errorMessage = 'ভুল ইমেইল বা পাসওয়ার্ড। অনুগ্রহ করে আবার চেষ্টা করুন।';
          } else if (status === 404) {
            errorMessage = 'এই ইমেইল দিয়ে কোন অ্যাকাউন্ট পাওয়া যায়নি।';
          } else if (status === 500) {
            errorMessage = 'সার্ভার এ সমস্যা হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।';
          } else if (apiMessage) {
            errorMessage = apiMessage;
          }
        } else if (axiosError.request) {
          errorMessage = 'ইন্টারনেট সংযোগ সমস্যা। আপনার ইন্টারনেট চেক করুন।';
        }
      } else if (error instanceof Error) {
        // If it's already an Error we threw, use its message
        errorMessage = error.message;
      }
      
      throw new Error(errorMessage);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

