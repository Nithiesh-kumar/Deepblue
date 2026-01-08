import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Role } from '../types';
import { auditService } from '../services/AuditService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, role?: Role) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Mock user database
const MOCK_USERS: Record<string, User> = {
  'admin@reefwatch.com': { id: 'u-001', email: 'admin@reefwatch.com', name: 'System Administrator', role: 'admin' },
  'operator@reefwatch.com': { id: 'u-002', email: 'operator@reefwatch.com', name: 'Field Operator', role: 'operator' },
  'viewer@reefwatch.com': { id: 'u-003', email: 'viewer@reefwatch.com', name: 'Guest Viewer', role: 'viewer' },
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate checking for existing session
    const storedUser = localStorage.getItem('reef_watch_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse stored user', e);
        localStorage.removeItem('reef_watch_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, role: Role = 'admin') => {
    setIsLoading(true);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Simple mock logic: accept any valid email format, default to admin if not in mock list
    // In a real app, this would call supabase.auth.signInWithPassword
    const mockUser = MOCK_USERS[email] || {
        id: `u-${Math.random().toString(36).substr(2, 5)}`,
        email,
        name: email.split('@')[0],
        role
    };

    setUser(mockUser);
    localStorage.setItem('reef_watch_user', JSON.stringify(mockUser));
    
    auditService.log('USER_LOGIN', mockUser.id, `User logged in via Web Client`, 'info');
    
    setIsLoading(false);
  };

  const logout = () => {
    if (user) {
        auditService.log('USER_LOGOUT', user.id, `User logged out`, 'info');
    }
    setUser(null);
    localStorage.removeItem('reef_watch_user');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
