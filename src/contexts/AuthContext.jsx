import React, { useContext, useState, useEffect } from 'react';

const AuthContext = React.createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // This is a mock login function. In a real app, you'd integrate with a backend.
  function login(email, password) {
    // In a real app, you would have user objects with more details.
    setCurrentUser({ email });
    return Promise.resolve();
  }

  function logout() {
    setCurrentUser(null);
    return Promise.resolve();
  }

  useEffect(() => {
    // On component mount, we check if there's a user session.
    // For this example, we'll just set loading to false.
    setLoading(false);
  }, []);

  const value = {
    currentUser,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}