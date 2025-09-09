import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Login.css";
import Navbar from "../components/Navbar";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ Admin login check
    if (email === "admin" && password === "admin123") {
      // Save admin flag in localStorage
      localStorage.setItem("admin", "true");
      navigate("/admin/dashboard"); // Redirect to AdminDashboard
      return;
    }

    // Normal user login
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", { email, password });

      if (res.data) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        navigate("/profile"); // Redirect regular user to profile
      }

    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <>
      <Navbar />
      <div className="login-container">
        <div className="login-left">
          <div className="login-left-content">
            <h1>Bathco International</h1>
            <p>Luxury Bathware & Kitchenware for Modern Living</p>
          </div>
        </div>

        <div className="login-right">
          <div className="login-right-content">
            <h2>Welcome Back</h2>
            <p>Please sign in to continue</p>

            <form className="login-form" onSubmit={handleSubmit}>
              <label htmlFor="email">Email or Username</label>
              <input
                id="email"
                type="text"
                placeholder="Enter your email or username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="small-input"
              />

              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="small-input"
              />

              <button type="submit" className="btn-login">Sign In</button>
            </form>

            <p className="signup-text">
              Don’t have an account? <a href="/register">Sign up for free!</a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;
