// src/pages/admin/AdminDashboard.jsx
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../../styles/admin/AdminDashboard.css";

function AdminDashboard({ children }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("adminAuth"); // clear admin session
    navigate("/login"); // redirect to login
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">Bathco Admin</div>
        <nav className="admin-nav">
          <ul>
            <li>
              <NavLink to="/admin" end className="nav-link">
                <i className="fas fa-home"></i> Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/users" className="nav-link">
                <i className="fas fa-users"></i> Users
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/adminproduct" className="nav-link">
                <i className="fas fa-box"></i> Products
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/orders" className="nav-link">
                <i className="fas fa-shopping-cart"></i> Orders
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/messages" className="nav-link">
                <i className="fas fa-envelope"></i> Messages
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/employee" className="nav-link">
                <i className="fas fa-id-badge"></i> Employees
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/suppliers" className="nav-link">
                <i className="fas fa-truck"></i> Suppliers
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="logout-section">
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-content">{children}</main>
    </div>
  );
}

export default AdminDashboard;
