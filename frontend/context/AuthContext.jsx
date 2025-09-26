"use client";

import { createContext, useContext, useState, useEffect } from "react";
import translations from "@/constants/translation.json";
import { useRouter } from "next/navigation";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [lang, setlang] = useState("en");
  const router = useRouter();

  useEffect(() => {
      const savedLang = localStorage.getItem("language") || "en";
      setlang(savedLang);
      /* const savedUser = localStorage.getItem("userInfo");
      if(savedUser){
        setUser(JSON.parse(savedUser));
        setIsLoggedIn(true);
      } */
  }, []);

  const login = (userInfo) => {    
    setIsLoggedIn(true);
    setUser(userInfo)
    setlang("en");
    localStorage.setItem("language", "en");
    router.push("/chat");
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUser(null);
    localStorage.clear();
    router.push("/");
  };

  const changeLanguage = (newLang)=> {
      setlang(newLang);
      localStorage.setItem("language", newLang);
  }

  const t = (key) => {
      return translations[lang]?.[key] || key;
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout, lang, changeLanguage, t }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
