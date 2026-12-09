import { createContext, useState, useContext, useEffect } from 'react';
import PropTypes from 'prop-types';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const clearSession = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('userData');
      setIsLoggedIn(false);
      setUserData(null);
    };
    const syncSession = () => {
      const token = localStorage.getItem('token');
      const rawUser = localStorage.getItem('userData');
      if (!token || !rawUser) return clearSession();
      try {
        setUserData(JSON.parse(rawUser));
        setIsLoggedIn(true);
      } catch {
        clearSession();
      }
    };
    syncSession();
    window.addEventListener('auth:expired', clearSession);
    window.addEventListener('storage', syncSession);
    return () => {
      window.removeEventListener('auth:expired', clearSession);
      window.removeEventListener('storage', syncSession);
    };
  }, []);

  const login = (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userData', JSON.stringify(user));
    setIsLoggedIn(true);
    setUserData(user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    setIsLoggedIn(false);
    setUserData(null);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, userData, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
AuthProvider.propTypes = { children: PropTypes.node.isRequired };

export const useAuth = () => useContext(AuthContext);
