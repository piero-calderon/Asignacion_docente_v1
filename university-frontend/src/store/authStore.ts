import { create } from 'zustand';
import { authService } from '../services/authService';
import type { LoginCredentials, User } from '../types';

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,

  login: async (credentials) => {
    try {
      const response = await authService.login(credentials);
      set({
        user: response.user,
        isAuthenticated: true,
      });
      return true;
    } catch {
      set({
        user: null,
        isAuthenticated: false,
      });
      return false;
    }
  },

  logout: async () => {
    await authService.logout();
    set({
      user: null,
      isAuthenticated: false,
    });
  },
}));
