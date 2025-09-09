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
        <h2 className="admin-logo">Bathco Admin</h2>
        <nav>
          <ul>
            <li>
              <NavLink to="/admin" end className="nav-link">
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/users" className="nav-link">
                Users
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/products" className="nav-link">
                Products
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/orders" className="nav-link">
                Orders
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/messages" className="nav-link">
                Messages
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/employees" className="nav-link">
                Employees
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/suppliers" className="nav-link">
                Suppliers
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="logout-section">
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-content">{children}</main>
    </div>
  );
}

export default AdminDashboard;
