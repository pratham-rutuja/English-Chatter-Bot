"use client";

import { useState, useEffect } from "react";
import Header from "./Header";
import Footer from "./Footer";
import Login from "./Login";
import ChatbotWrapper from "./ChatbotWrapper";
import {APP_CONFIG_DEFAULTS} from "@/app-config";

export default function App() {
  const [user, setUser] = useState<any>(null);
  console.log(user);

  useEffect(() => {
    const saveUser = localStorage.getItem("user");
    if (saveUser) setUser(JSON.parse(saveUser));
    console.log("save user", saveUser);
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  // ✅ After login, render chatbot wrapped with header/footer
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header user={user} onLogout={handleLogout} />
      <main style={{ flex: 1, padding: 20 }}>
        {!user ? (
          <Login onLogin={handleLogin} />
        ) : (
          <ChatbotWrapper appConfig={APP_CONFIG_DEFAULTS} />
        )}
      </main>
      <Footer />
    </div>
  );
}