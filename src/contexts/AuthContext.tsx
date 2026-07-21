import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, getApiErrorMessage } from '../services/api';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  userType: 'patient' | 'hospital' | 'ambulance' | 'admin';
  bloodType?: string;
  emergencyContacts?: Array<{
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  }>;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  dateOfBirth: string;
  bloodType: string;
  emergencyContacts?: Array<{
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);


  // Restore session on refresh
  useEffect(() => {
    const restore = async () => {
      try {
        const res = await api.get('/auth/verify');

        const backendUser = res.data?.user;

        // Backend user shape is Mongo user doc with _id and userType.
        if (backendUser) {
          setUser({
            id: backendUser._id,
            email: backendUser.email,
            firstName: backendUser.firstName,
            lastName: backendUser.lastName,
            phone: backendUser.phone,
            userType: backendUser.userType,
            bloodType: backendUser.bloodType,
            emergencyContacts: backendUser.emergencyContacts,
          });
        }
      } catch (e) {
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }

    };

    restore();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });

    // Cookie-based auth: token is stored in HttpOnly cookie by backend
    const backendUser = res.data?.user;

    if (!backendUser) {
      throw new Error(res.data?.error || 'Login failed');
    }

    setToken(null);


    if (backendUser) {
      setUser({
        id: backendUser.id,
        email: backendUser.email,
        firstName: backendUser.firstName,
        lastName: backendUser.lastName,
        phone: backendUser.phone,
        userType: backendUser.userType,
        bloodType: (backendUser as any).bloodType,
        emergencyContacts: (backendUser as any).emergencyContacts,
      } as User);

    }
  };


  const register = async (userData: RegisterData) => {
    const res = await api.post('/auth/register', {
      email: userData.email,
      password: userData.password,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phone: userData.phone,
      dateOfBirth: userData.dateOfBirth,
      bloodType: userData.bloodType,
      emergencyContacts: userData.emergencyContacts || [],
    });

    // Cookie-based auth: token is stored in HttpOnly cookie by backend
    const backendUser = res.data?.user;

    if (!backendUser) {
      throw new Error(res.data?.error || 'Registration failed');
    }

    setToken(null);

    if (backendUser) {
      setUser({

        id: backendUser.id,
        email: backendUser.email,
        firstName: backendUser.firstName,
        lastName: backendUser.lastName,
        phone: backendUser.phone,
        userType: backendUser.userType,
      } as User);
    }
  };


  const logout = () => {
    setToken(null);
    setUser(null);
    api.post('/auth/logout').catch(() => {});
  };


  const value: AuthContextType = {
    user,
    token,
    login: async (email, password) => {
      try {
        await login(email, password);
      } catch (e) {
        throw new Error(getApiErrorMessage(e));
      }
    },
    register: async (userData) => {
      try {
        await register(userData);
      } catch (e) {
        throw new Error(getApiErrorMessage(e));
      }
    },
    logout,
    loading,
    isAuthenticated: !!user,

  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

