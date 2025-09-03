import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  userType: 'patient' | 'hospital' | 'ambulance';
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
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Set up axios defaults
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Verify token on app load
  useEffect(() => {
    const verifyToken = async () => {
      if (token) {
        try {
                  // Mock token verification - for demo purposes
        // In a real app, this would verify with the server
        if (token.startsWith('mock-jwt-token-')) {
          // For demo purposes, we'll use a default patient user
          // In a real app, the token would contain user information
          const mockUser = {
            id: '1',
            email: 'demo@carecircle.com',
            firstName: 'Demo',
            lastName: 'Patient',
            phone: '+1234567890',
            userType: 'patient' as const,
            bloodType: 'O+',
            emergencyContacts: [
              {
                name: 'Emergency Contact',
                phone: '+1987654321',
                relationship: 'Family',
                isPrimary: true
              }
            ]
          };
          setUser(mockUser);
        } else {
            throw new Error('Invalid token');
          }
        } catch (error) {
          console.error('Token verification failed:', error);
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    verifyToken();
  }, [token]);

  const login = async (email: string, password: string) => {
    try {
      // Mock authentication - for demo purposes
      // In a real app, this would be a server call
      
      // Demo credentials for different user types
      const demoCredentials = {
        'demo@carecircle.com': { password: 'password123', userType: 'patient' as const },
        'hospital@carecircle.com': { password: 'hospital123', userType: 'hospital' as const },
        'ambulance@carecircle.com': { password: 'ambulance123', userType: 'ambulance' as const }
      };

      const credential = demoCredentials[email as keyof typeof demoCredentials];
      
      if (credential && credential.password === password) {
        let mockUser;
        
        switch (credential.userType) {
          case 'patient':
            mockUser = {
              id: '1',
              email: email,
              firstName: 'Demo',
              lastName: 'Patient',
              phone: '+1234567890',
              userType: 'patient' as const,
              bloodType: 'O+',
              emergencyContacts: [
                {
                  name: 'Emergency Contact',
                  phone: '+1987654321',
                  relationship: 'Family',
                  isPrimary: true
                }
              ]
            };
            break;
            
          case 'hospital':
            mockUser = {
              id: '2',
              email: email,
              firstName: 'City',
              lastName: 'General Hospital',
              phone: '+1234567891',
              userType: 'hospital' as const
            };
            break;
            
          case 'ambulance':
            mockUser = {
              id: '3',
              email: email,
              firstName: 'John',
              lastName: 'Driver',
              phone: '+1234567892',
              userType: 'ambulance' as const
            };
            break;
            
          default:
            throw new Error('Invalid user type');
        }
        
        const mockToken = 'mock-jwt-token-' + Date.now();
        
        localStorage.setItem('token', mockToken);
        setToken(mockToken);
        setUser(mockUser);
      } else {
        throw new Error('Invalid email or password');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      // Mock registration - for demo purposes
      // In a real app, this would be a server call
      const mockUser = {
        id: '2',
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phone,
        userType: 'patient' as const,
        bloodType: userData.bloodType,
        emergencyContacts: userData.emergencyContacts || []
      };
      
      const mockToken = 'mock-jwt-token-' + Date.now();
      
      localStorage.setItem('token', mockToken);
      setToken(mockToken);
      setUser(mockUser);
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    loading,
    isAuthenticated: !!user && !!token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 