import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../api";

// Create Authentication Context
const AuthContext = createContext(null);

// Authentication Provider
export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether user is already logged in
  useEffect(() => {

    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    api.get("/auth/me")
      .then(({ data }) => {
        setUser(data.user);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });

  }, []);

  // Student Login
  const login = async (email, password) => {

    const { data } = await api.post("/auth/login", {
      email,
      password
    });

    localStorage.setItem("token", data.token);

    setUser(data.user);

    return data.user;
  };

  // Student Registration
  const register = async (form) => {

    const { data } = await api.post("/auth/register", form);

    localStorage.setItem("token", data.token);

    setUser(data.user);

    return data.user;
  };

  // Student Logout
  const logout = () => {

    localStorage.removeItem("token");

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom Hook
export const useAuth = () => useContext(AuthContext);
