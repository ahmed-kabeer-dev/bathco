import React from "react";
import "../styles/Footer.css";
import logo from "../assets/images/logo.jpg";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        {/* Logo and Company Info */}
        <div className="footer-section logo-text">
          <img src={logo} alt="Bathco Logo" className="footer-logo" />
          <div className="company-info">
            <h4>Bathco International</h4>
            <p>79, Avissawella Rd, Wellampitiya</p>
            <p>Hours: 8:00 - 17:00, Mon - Sat</p>
            <p>Email: bathco@gmail.com</p>
          </div>
        </div>

        {/* Products */}
        <div className="product-section">
          <h4>Products</h4>
          <ul>
            <li><a href="#">Bathware</a></li>
            <li><a href="#">Tiles</a></li>
            <li><a href="#">Accessories</a></li>
          </ul>
        </div>

        {/* Quick Links */}
        <div className="link-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="#">Contact Us</a></li>
            <li><a href="#">About Us</a></li>
          </ul>
        </div>

        {/* Social Icons */}
        <div className="footer-section">
          <h4>Follow Us</h4>
          <div className="social-icons">
            <i className="bx bxl-facebook"></i>
            <i className="bx bxl-twitter"></i>
            <i className="bx bxl-instagram"></i>
          </div>
        </div>
      </div>

      
    </footer>
    
  );
}