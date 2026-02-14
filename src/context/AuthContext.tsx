import { createContext, useContext, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { UserProfile } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface AuthContextType {
  isAuthenticated: boolean;
  user: UserProfile | null;
  login: (username: string) => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useLocalStorage<UserProfile | null>('stocktracker_user', null);

  const isAuthenticated = user !== null;

  const login = useCallback((username: string) => {
    const newUser: UserProfile = {
      id: crypto.randomUUID(),
      username,
      displayName: username,
      professionalTitle: 'Stock Trader',
      profilePicture: '',
      createdAt: new Date(),
    };
    setUser(newUser);
  }, [setUser]);

  const logout = useCallback(() => {
    setUser(null);
  }, [setUser]);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, ...updates };
    });
  }, [setUser]);

  const value: AuthContextType = {
    isAuthenticated,
    user,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
