// frontend/src/pages/Contact.jsx
import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/Contact.css";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Contact = () => {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.fullName || !form.email || !form.message) {
      setError("Please fill name, email and message.");
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post(`${API}/api/messages`, form);
      setLoading(false);
      setConfirmOpen(true);
      setForm({ fullName: "", email: "", phone: "", message: "" });
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || "Failed to send. Please try again.");
      console.error("Contact submit error:", err);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="contact-container">
        {/* Left Side */}
        <div className="contact-info">
          <h2>HELP & CONTACT US</h2>
          <p>
            If you have any questions or require support, please fill out the form or
            contact us using the details below. Our team will respond promptly.
          </p>
          <p>79, Avissawella Road, Wellampitiya.</p>
          <p>📞 +94 76 677 3344</p>

          <div className="social-section">
            <p>Join Our Social Media</p>
            <div className="social-icons">
              <a href="#"><i className="fab fa-facebook"></i></a>
              <a href="#"><i className="fab fa-instagram"></i></a>
              <a href="#"><i className="fab fa-x-twitter"></i></a>
              <a href="#"><i className="fab fa-whatsapp"></i></a>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="contact-form">
          <form onSubmit={handleSubmit}>
            {error && <div className="contact-error">{error}</div>}

            <label>FULL NAME</label>
            <input
              name="fullName"
              type="text"
              placeholder="Enter your full name"
              value={form.fullName}
              onChange={handleChange}
            />

            <label>EMAIL</label>
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
            />

            <label>PHONE NUMBER (optional)</label>
            <input
              name="phone"
              type="text"
              placeholder="Enter phone number"
              value={form.phone}
              onChange={handleChange}
            />

            <label>MESSAGE</label>
            <textarea
              name="message"
              placeholder="Enter your message"
              value={form.message}
              onChange={handleChange}
            ></textarea>

            <button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Submit"}
            </button>
          </form>
        </div>
      </div>

      <Footer />

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="confirm-backdrop" onClick={() => setConfirmOpen(false)}>
          <div className="confirm-card" onClick={(e) => e.stopPropagation()}>
            <h3>Message Sent</h3>
            <p>Thank you — your message has been submitted. We'll get back to you soon.</p>
            <button onClick={() => setConfirmOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contact;
