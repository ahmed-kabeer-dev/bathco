import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Register.css";
import Navbar from "../components/Navbar";

function Register() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("❌ Passwords do not match");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        },
        { headers: { "Content-Type": "application/json" } }
      );

      alert("✅ Registration successful! Please login.");
      navigate("/login"); // ✅ redirect to login instead of auto-login
    } catch (error) {
      console.error("Registration Error:", error.response?.data || error.message);
      alert("❌ Registration failed: " + (error.response?.data?.message || "Try again"));
    }
  };

  return (
    <>
      <Navbar />

      <div className="register-container">
        {/* Left Side */}
        <div className="register-left">
          <div className="register-left-content">
            <h1>Bathco International</h1>
            <p>Luxury Bathware & Kitchenware for Modern Living</p>
          </div>
        </div>

        {/* Right Side */}
        <div className="register-right">
          <div className="register-right-content">
            <h2>Create Account</h2>
            <p>Join us and experience modern luxury living</p>

            <form className="register-form" onSubmit={handleSubmit}>
              <label htmlFor="firstName">First Name</label>
              <input
                type="text"
                id="firstName"
                className="small-input"
                placeholder="Enter your first name"
                value={formData.firstName}
                onChange={handleChange}
                required
              />

              <label htmlFor="lastName">Last Name</label>
              <input
                type="text"
                id="lastName"
                className="small-input"
                placeholder="Enter your last name"
                value={formData.lastName}
                onChange={handleChange}
                required
              />

              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                className="small-input"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                className="small-input"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                required
              />

              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                className="small-input"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                className="small-input"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />

              <button type="submit" className="btn-register">
                Register
              </button>
            </form>

            <button className="btn-google">
              <img
                src="https://cdn-icons-png.flaticon.com/512/281/281764.png"
                alt="Google"
              />
              Sign up with Google
            </button>

            <p className="login-text">
              Already have an account? <a href="/login">Login</a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Register;
