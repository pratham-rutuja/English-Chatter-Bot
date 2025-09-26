"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import "./style.css"

export default function Login({ onSuccess }) {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const userInfo = {
      "username": "admin",
      "password": "1234"
    };

    if (username === userInfo.username && password === userInfo.password) {
      localStorage.setItem("userInfo", JSON.stringify(userInfo));
      login(userInfo);
    } else {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="wrapper">
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
        <h2>Login</h2>
        <div className="input-field">
          <input type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)} required />
          <label>Enter your email</label>
        </div>
        <div className="input-field">
          <input type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)} required />
          <label>Enter your password</label>
        </div>
        <div className="forget">
          <label> {/* for="remember" */}
            <input type="checkbox" id="remember" />
            <p>Remember me</p>
          </label>
          <a href="#">Forgot password?</a>
        </div>
        <button type="submit" className="btn">Log In</button>
        <div className="register">
          <p>Don't have an account? <a href="#" style={{color: "blue"}}>Register</a></p>
        </div>
      </form>
    </div>
  );
}
