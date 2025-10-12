import React, { useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = React.createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function login(email, password) {
    const data = await authService.login({ email, password });
    setCurrentUser(data.user);
    localStorage.setItem('token', data.token);
  }

  function logout() {
    setCurrentUser(null);
    localStorage.removeItem('token');
  }

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const user = await authService.verifyToken();
        setCurrentUser(user);
      } catch (error) {
        setCurrentUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifyUser();
  }, []);

  const value = {
    currentUser,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}