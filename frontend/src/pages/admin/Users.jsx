import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminDashboard from "./AdminDashboard";
import "../../styles/admin/Users.css";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  ResponsiveContainer,
} from "recharts";

function Users() {
  const [activeTab, setActiveTab] = useState("users");

  const [allUsers, setAllUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewCard, setShowViewCard] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });

  // Fetch all users
  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/users");
      setAllUsers(res.data);
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users dynamically
  useEffect(() => {
    if (!search) {
      setUsers(allUsers);
    } else {
      const filtered = allUsers.filter(
        (u) =>
          u.firstName?.toLowerCase().includes(search.toLowerCase()) ||
          u.lastName?.toLowerCase().includes(search.toLowerCase()) ||
          u.email?.toLowerCase().includes(search.toLowerCase()) ||
          u.phone?.includes(search)
      );
      setUsers(filtered);
    }
  }, [search, allUsers]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search) return setUsers(allUsers);

    const filtered = allUsers.filter(
      (u) =>
        u.firstName?.toLowerCase().includes(search.toLowerCase()) ||
        u.lastName?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase()) ||
        u.phone?.includes(search)
    );
    setUsers(filtered);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${id}`);
      fetchUsers();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/admin/users", formData);
      fetchUsers();
      setShowAddModal(false);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
      });
    } catch (err) {
      console.error("Add user error:", err);
    }
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `http://localhost:5000/api/admin/users/${selectedUser._id}`,
        formData
      );
      fetchUsers();
      setShowEditModal(false);
    } catch (err) {
      console.error("Edit user error:", err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      password: "",
    });
    setShowEditModal(true);
  };

  const openViewCard = (user) => {
    setSelectedUser(user);
    setShowViewCard(true);
  };

  // ===== Analytics Data =====
  const totalUsers = allUsers.length;
  const activeUsers = allUsers.filter(
    (u) => new Date(u.lastLogin) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  ).length;
  const inactiveUsers = totalUsers - activeUsers;

  // New users registered this month
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const newUsersThisMonth = allUsers.filter((u) => {
    const createdDate = new Date(u.createdAt);
    return (
      createdDate.getMonth() === currentMonth &&
      createdDate.getFullYear() === currentYear
    );
  }).length;

  // Churn Rate: Inactive / Total
  const churnRate = totalUsers > 0 ? ((inactiveUsers / totalUsers) * 100).toFixed(1) : 0;

  // Pie chart
  const pieData = [
    { name: "Active Users", value: activeUsers },
    { name: "Inactive Users", value: inactiveUsers },
  ];
  const pieColors = ["#4caf50", "#f44336"];

  // User Growth by Month
  const growthData = allUsers.reduce((acc, user) => {
    const month = new Date(user.createdAt).toLocaleString("default", {
      month: "short",
      year: "numeric",
    });
    const existing = acc.find((d) => d.month === month);
    if (existing) {
      existing.users += 1;
    } else {
      acc.push({ month, users: 1 });
    }
    return acc;
  }, []);

  // Latest 5 Registered Users
  const latestUsers = [...allUsers]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  // ===== PDF Report Generator =====
  const generatePDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("User Analytics Report", 14, 22);

    // Metrics table
    const tableData = [
      ["Total Users", totalUsers],
      ["Active Users (last 30 days)", activeUsers],
      ["Inactive Users", inactiveUsers],
      ["New Users This Month", newUsersThisMonth],
      ["Churn Rate (%)", churnRate + "%"],
    ];
    autoTable(doc, {
      startY: 30,
      head: [["Metric", "Value"]],
      body: tableData,
    });

    // Heading for Latest Users
    let finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(16);
    doc.text("Latest Registered Users", 14, finalY);

    // Latest users table (Name, Email, Registered Date)
    autoTable(doc, {
      startY: finalY + 5,
      head: [["Name", "Email", "Registered On"]],
      body: latestUsers.map((u) => [
        `${u.firstName} ${u.lastName}`,
        u.email,
        new Date(u.createdAt).toLocaleDateString(),
      ]),
    });

    // Capture charts (Growth & Pie)
    const growthChartEl = document.getElementById("growthChart");
    const pieChartEl = document.querySelector(".chart-box:nth-child(2)");

    if (growthChartEl && pieChartEl) {
      Promise.all([html2canvas(growthChartEl), html2canvas(pieChartEl)]).then(
        ([growthCanvas, pieCanvas]) => {
          const growthImg = growthCanvas.toDataURL("image/png");
          const pieImg = pieCanvas.toDataURL("image/png");

          doc.addPage();
          doc.setFontSize(16);
          doc.text("User Growth Chart", 14, 20);
          doc.addImage(growthImg, "PNG", 15, 30, 180, 90);

          doc.text("Active vs Inactive Users Chart", 14, 130);
          doc.addImage(pieImg, "PNG", 40, 140, 130, 90);

          doc.save("user_report.pdf");
        }
      );
    } else {
      doc.save("user_report.pdf");
    }
  };



  return (
    <AdminDashboard>
      <div className="users-page">
        <h1>User Management & Analytics</h1>

        {/* Tabs */}
        <div className="tab-nav">
          <button
            className={`tab-btn ${activeTab === "users" ? "active" : ""}`}
            onClick={() => setActiveTab("users")}
          >
            Users
          </button>
          <button
            className={`tab-btn ${activeTab === "analytics" ? "active" : ""}`}
            onClick={() => setActiveTab("analytics")}
          >
            Report & Analytics
          </button>
        </div>

        {/* ===== Users Tab ===== */}
        {activeTab === "users" && (
          <>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by name, email, or phone"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="btn-search" onClick={handleSearch}>
                Search
              </button>
              <button
                className="btn-add"
                onClick={() => {
                  setFormData({
                    firstName: "",
                    lastName: "",
                    email: "",
                    phone: "",
                    password: "",
                  });
                  setShowAddModal(true);
                }}
              >
                + Add User
              </button>
            </div>

            <table className="users-table">
              <thead>
                <tr>
                  <th>First Name</th>
                  <th>Last Name</th>
                  <th>Email (Username)</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user._id}>
                      <td>{user.firstName}</td>
                      <td>{user.lastName}</td>
                      <td>{user.email}</td>
                      <td>{user.phone}</td>
                      <td>
                        <FaEye
                          className="icon-view"
                          title="View"
                          onClick={() => openViewCard(user)}
                        />
                        <FaEdit
                          className="icon-edit"
                          title="Edit"
                          onClick={() => openEditModal(user)}
                        />
                        <FaTrash
                          className="icon-delete"
                          title="Delete"
                          onClick={() => handleDelete(user._id)}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5">No users found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </>
        )}

        {/* ===== Analytics Tab ===== */}
        {activeTab === "analytics" && (
          <div className="analytics-section">
            <h2>User Analytics Overview</h2>

            {/* Metric Cards */}
            <div className="metrics-grid">
              <div className="metric-card">
                <h4>Total Users</h4>
                <p>{totalUsers}</p>
              </div>
              <div className="metric-card">
                <h4>Active Users (30d)</h4>
                <p>{activeUsers}</p>
              </div>
              <div className="metric-card">
                <h4>Inactive Users</h4>
                <p>{inactiveUsers}</p>
              </div>
              <div className="metric-card">
                <h4>New Users This Month</h4>
                <p>{newUsersThisMonth}</p>
              </div>
              <div className="metric-card">
                <h4>Churn Rate</h4>
                <p>{churnRate}%</p>
              </div>
            </div>

            {/* Charts */}
            <div className="charts-grid">
              <div className="chart-box" id="growthChart">
                <h3>User Growth</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={growthData}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="users" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-box">
                <h3>Active vs Inactive Users</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={pieColors[index]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Latest Users Table */}
            <div className="latest-users">
              <h3>Latest Registered Users</h3>
              {latestUsers.length > 0 ? (
                <table className="latest-users-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Registered On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latestUsers.map((u) => (
                      <tr key={u._id}>
                        <td>
                          {u.firstName} {u.lastName}
                        </td>
                        <td>{u.email}</td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No recent users found.</p>
              )}
            </div>

            <button className="btn-report" onClick={generatePDF}>
              📊 Download PDF Report
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit/View Modals stay unchanged */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Add User</h2>
            <form className="modal-form" onSubmit={handleAddUser}>
              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="phone"
                placeholder="Phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <div className="modal-actions">
                <button type="submit" className="btn-save">
                  Save
                </button>
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Edit User</h2>
            <form className="modal-form" onSubmit={handleEditUser}>
              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="phone"
                placeholder="Phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
              <input
                type="password"
                name="password"
                placeholder="Password (leave blank to keep unchanged)"
                value={formData.password}
                onChange={handleChange}
              />
              <div className="modal-actions">
                <button type="submit" className="btn-save">
                  Update
                </button>
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewCard && selectedUser && (
        <div className="modal-overlay">
          <div className="view-card">
            <h2>User Details</h2>
            <p>
              <strong>First Name:</strong> {selectedUser.firstName}
            </p>
            <p>
              <strong>Last Name:</strong> {selectedUser.lastName}
            </p>
            <p>
              <strong>Email:</strong> {selectedUser.email}
            </p>
            <p>
              <strong>Phone:</strong> {selectedUser.phone}
            </p>
            <button className="btn-close" onClick={() => setShowViewCard(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </AdminDashboard>
  );
}


export default Users;

// Users.jsx
export const fetchUsers = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/admin/users");
    return res.data;
  } catch (err) {
    console.error(err);
    return [];
  }
};

