import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Profile.css";
import tilesImg from "../assets/images/avatar.png";
import Navbar from "../components/Navbar";

function Sidebar({ handleSignOut }) {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  return (
    <aside className="sidebar">
      <div className="profile">
        <img src={tilesImg} alt="avatar" className="avatar" />
        <h3>{`${user.firstName || ""} ${user.lastName || ""}`.trim() || "User"}</h3>
      </div>
      <ul className="sidebar-links">
        <li><span className="material-symbols-outlined">person</span> My Account</li>
        <li><span className="material-symbols-outlined">shopping_bag</span> Order</li>
        <li><span className="material-symbols-outlined">payment</span> Payments</li>
      </ul>
      <button className="signout" onClick={handleSignOut}>
        <span className="material-symbols-outlined">logout</span> Sign Out
      </button>
    </aside>
  );
}

function ProfileDetails({ user, setUser }) {
  const [isEditing, setIsEditing] = useState(false);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        "http://localhost:5000/api/auth/update",
        {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
      setIsEditing(false);
      alert("✅ Profile updated successfully!");
    } catch (err) {
      console.error("Profile update error:", err.response?.data || err.message);
      alert("❌ Failed to update profile: " + (err.response?.data?.message || "Server error"));
    }
  };

  return (
    <section className="profile-details">
      <div className="header">
        <h2>Account Details</h2>
        <button className="edit-btn" onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? "Cancel" : "Edit Details"}
        </button>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>First Name</label>
          <input
            type="text"
            name="firstName"
            value={user.firstName || ""}
            disabled={!isEditing}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Last Name</label>
          <input
            type="text"
            name="lastName"
            value={user.lastName || ""}
            disabled={!isEditing}
            onChange={handleChange}
          />
        </div>
      </div>
      <div className="form-group1">
        <label>Phone Number</label>
        <input
          type="text"
          name="phone"
          value={user.phone || ""}
          disabled={!isEditing}
          onChange={handleChange}
        />
      </div>
      <div className="form-group1">
        <label>Email</label>
        <input
          type="email"
          name="email"
          value={user.email || ""}
          disabled={!isEditing}
          onChange={handleChange}
        />
      </div>
      {isEditing && (
        <button onClick={handleSave} className="btn-save">Save</button>
      )}
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-section">
        <h4>Bathco International</h4>
        <p>123 Main Street, Colombo, Sri Lanka</p>
        <p>Phone: +94 11 234 5678</p>
        <p>Email: info@bathco.com</p>
      </div>
      <div className="footer-section">
        <h4>Quick Links</h4>
        <ul>
          <li>Home</li>
          <li>Products</li>
          <li>Contact</li>
        </ul>
      </div>
      <div className="footer-section">
        <h4>Follow Us</h4>
        <div className="social-icons">
          <i className="bx bxl-twitter">Twitter</i>
          <i className="bx bxl-facebook">Facebook</i>
          <i className="bx bxl-instagram">Instagram</i>
        </div>
      </div>
    </footer>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || {}
  );

  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="app">
      <Navbar />
      <div className="page-container">
        <Sidebar handleSignOut={handleSignOut} />
        <ProfileDetails user={user} setUser={setUser} />
      </div>
      <Footer />
    </div>
  );
}
