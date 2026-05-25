import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import api, { getCsrfCookie } from '../services/api';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'student' | 'instructor' | 'admin';
  bio?: string | null;
  profile_photo_path?: string | null;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: 'student' | 'instructor';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: { email: string; password?: string }) => Promise<any>;
  register: (data: RegisterData) => Promise<any>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const updateUser = (updatedUser: User) => {
    localStorage.setItem('skillhub_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  useEffect(() => {
    const initAuth = async () => {
      const storedUser = localStorage.getItem('skillhub_user');

      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (err) {
          console.error('Failed to parse stored user', err);
          localStorage.removeItem('skillhub_user');
        }
      } else {
        // Try fetching user from Laravel session if cookie exists
        try {
          const res = await api.get('/api/user');
          if (res.data) {
            setUser(res.data);
            localStorage.setItem('skillhub_user', JSON.stringify(res.data));
          }
        } catch (err) {
          // User is not authenticated on backend, ignore
        }
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: { email: string; password?: string }) => {
    setLoading(true);

    try {
      await getCsrfCookie();
      await api.post('/login', credentials);

      const userRes = await api.get('/api/user');
      const userData = userRes.data;

      localStorage.setItem('skillhub_user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    setLoading(true);

    try {
      await getCsrfCookie();
      await api.post('/register', data);

      const userRes = await api.get('/api/user');
      const userData = userRes.data;

      localStorage.setItem('skillhub_user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await api.post('/logout');
      localStorage.removeItem('skillhub_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    );
  }

  return context;
};