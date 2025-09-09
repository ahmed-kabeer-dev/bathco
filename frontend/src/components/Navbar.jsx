import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaUser } from "react-icons/fa";
import "./../styles/Navbar.css";
import logo from "../assets/images/logo.jpg";

const Navbar = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, [location]); // update when route changes

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      {/* Logo */}
      <div className="navbar-logo">
        <img src={logo} alt="Bathco Logo" />
      </div>

      {/* Links */}
      <ul className="navbar-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/AboutUs">About Us</Link></li>
        <li><Link to="/products">Products</Link></li>
        <li><Link to="/Contact">Contact Us</Link></li>
      </ul>

      {/* Icons */}
      <div className="navbar-icons">
        <Link to="/cart" className="cart-link">
          <FaShoppingCart className="icon" />
        </Link>

        {isAuthenticated ? (
          <>
            <Link to="/profile" className="login-link">
              <FaUser className="icon" /> My Profile
            </Link>
           
          </>
        ) : (
          <Link to="/login" className="login-link">
            <FaUser className="icon" /> Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
