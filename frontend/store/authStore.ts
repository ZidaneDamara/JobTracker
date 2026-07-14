import { create } from 'zustand';
import { User } from '../types';
import { getAuthToken, setAuthToken, removeAuthToken } from '../lib/auth';
import axiosInstance from '../lib/axios';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: any) => Promise<boolean>;
  register: (userData: any) => Promise<boolean>;
  logout: () => void;
  initialize: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: typeof window !== 'undefined' ? getAuthToken() : null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  clearError: () => set({ error: null }),

  initialize: async () => {
    set({ isLoading: true, error: null });
    const token = getAuthToken();
    if (!token) {
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      return;
    }

    try {
      // In a real application, you might fetch '/me' to verify the token,
      // here we decode or check the stored user. Since we store token, let's parse payload
      const payloadBase64 = token.split('.')[1];
      if (!payloadBase64) throw new Error('Invalid token format');
      const payload = JSON.parse(atob(payloadBase64));

      // Expire check (exp is in seconds)
      if (payload.exp && Date.now() >= payload.exp * 1000) {
        throw new Error('Token expired');
      }

      // If we don't have a verify endpoint, build a minimal user from token payload
      const user: User = {
        id: payload.id,
        name: payload.name || 'User',
        email: payload.email,
        createdAt: new Date().toISOString(), // Mock
      };

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err: any) {
      removeAuthToken();
      set({ user: null, token: null, isAuthenticated: false, error: err.message, isLoading: false });
    }
  },

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.post('/auth/login', credentials);
      const { user, token } = response.data.data;

      setAuthToken(token);
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
      return true;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      set({ error: errMsg, isLoading: false });
      return false;
    }
  },

  register: async (userData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.post('/auth/register', userData);
      const { user, token } = response.data.data;

      setAuthToken(token);
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
      return true;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Registration failed.';
      set({ error: errMsg, isLoading: false });
      return false;
    }
  },

  logout: () => {
    removeAuthToken();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },
}));
