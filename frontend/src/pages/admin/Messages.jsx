import React, { useEffect, useState } from "react"; 
import axios from "axios";
import AdminDashboard from "./AdminDashboard";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import "../../styles/admin/Messages.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);

  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [activeTab, setActiveTab] = useState("messages");

  const fetchMessages = async (search = "") => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/admin/messages/admin`, {
        params: search ? { q: search } : {},
      });
      setMessages(res.data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      console.error("Fetch messages error:", err);
      alert("Failed to fetch messages");
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMessages(q);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this message?")) return;
    try {
      await axios.delete(`${API}/api/admin/messages/admin/${id}`);
      setMessages(messages.filter((m) => m._id !== id));
    } catch (err) {
      console.error("Delete message failed:", err);
      alert("Failed to delete");
    }
  };

  const handleStatusUpdate = async (id) => {
    try {
      const res = await axios.put(`${API}/api/admin/messages/admin/${id}`, {
        status: newStatus,
      });
      setMessages(messages.map((m) => (m._id === id ? res.data : m)));
      setEditing(null);
    } catch (err) {
      console.error("Status update failed:", err);
      alert("Failed to update status");
    }
  };

  // ------------------------
  // Analytics data
  // ------------------------
  const totalMessages = messages.length;
  const pendingMessages = messages.filter((m) => m.status === "Pending").length;
  const inProgressMessages = messages.filter((m) => m.status === "In Progress").length;
  const resolvedMessages = messages.filter((m) => m.status === "Resolved").length;

  const statusPieData = [
    { name: "Pending", value: pendingMessages },
    { name: "In Progress", value: inProgressMessages },
    { name: "Resolved", value: resolvedMessages },
  ];

  const COLORS = ["#ffc107", "#17a2b8", "#28a745"];

  const messagesByMonth = messages.reduce((acc, m) => {
    const month = new Date(m.createdAt).toLocaleString("default", { month: "short", year: "numeric" });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});
  const barData = Object.keys(messagesByMonth).map((month) => ({
    month,
    count: messagesByMonth[month],
  }));

  const latestMessages = [...messages]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  // ------------------------
  // Generate PDF
  // ------------------------
  const generatePDF = () => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Messages Report & Analytics", pageWidth / 2, 20, { align: "center" });

    const summaryData = [
      ["Total Messages", totalMessages],
      ["Pending", pendingMessages],
      ["In Progress", inProgressMessages],
      ["Resolved", resolvedMessages],
    ];

    doc.setFontSize(14);
    doc.text("Summary", 14, 32);

    autoTable(doc, {
      startY: 36,
      head: [["Metric", "Value"]],
      body: summaryData,
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [59, 76, 202], textColor: 255, halign: "center" },
      bodyStyles: { halign: "left" },
      theme: "striped",
    });

    // Latest Messages table
    let finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.text("Latest Messages", 14, finalY);

    autoTable(doc, {
      startY: finalY + 5,
      head: [["Name", "Email", "Phone", "Status", "Date"]],
      body: latestMessages.map((m) => [
        m.fullName,
        m.email,
        m.phone || "-",
        m.status,
        new Date(m.createdAt).toLocaleString(),
      ]),
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [59, 76, 202], textColor: 255, halign: "center" },
      theme: "striped",
    });

    // Charts
    const barChartEl = document.querySelector(".chart-box-bar");
    const pieChartEl = document.querySelector(".chart-box-pie");

    if (barChartEl && pieChartEl) {
      Promise.all([
        html2canvas(barChartEl, { scale: 2 }),
        html2canvas(pieChartEl, { scale: 2 }),
      ]).then(([barCanvas, pieCanvas]) => {
        const chartWidth = pageWidth - 28;

        doc.addPage();
        doc.setFontSize(14);
        doc.text("Messages per Month", 14, 20);
        const barHeight = (barCanvas.height * chartWidth) / barCanvas.width;
        doc.addImage(barCanvas.toDataURL("image/png"), "PNG", 14, 28, chartWidth, barHeight);

        doc.setFontSize(14);
        doc.text("Messages by Status", 14, barHeight + 40);
        const pieHeight = (pieCanvas.height * chartWidth) / pieCanvas.width;
        doc.addImage(pieCanvas.toDataURL("image/png"), "PNG", 14, barHeight + 48, chartWidth, pieHeight);

        doc.save("messages_report.pdf");
      });
    } else {
      doc.save("messages_report.pdf");
    }
  };

  return (
    <AdminDashboard>
      <div className="admin-messages-page">
        <h2>Messages Management</h2>

        {/* Tabs */}
        <div className="tab-buttons">
          <button
            className={activeTab === "messages" ? "tab-btn active" : "tab-btn"}
            onClick={() => setActiveTab("messages")}
          >
            Messages
          </button>
          <button
            className={activeTab === "analytics" ? "tab-btn active" : "tab-btn"}
            onClick={() => setActiveTab("analytics")}
          >
            Report & Analytics
          </button>
        </div>

        {activeTab === "messages" && (
          <>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by name, email, or phone"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <button className="btn-search" onClick={handleSearch}>
                Search
              </button>
              
            </div>

            <div className="messages-table-wrap">
              <table className="messages-table">
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Email</th>
                    <th>Phone Number</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan="6">Loading...</td>
                    </tr>
                  )}
                  {!loading && messages.length === 0 && (
                    <tr>
                      <td colSpan="6">No messages found.</td>
                    </tr>
                  )}
                  {messages.map((m) => (
                    <tr key={m._id}>
                      <td>{m.fullName}</td>
                      <td>{m.email}</td>
                      <td>{m.phone || "-"}</td>
                      <td>{new Date(m.createdAt).toLocaleString()}</td>
                      <td>
                        <span
                          className={`status ${
                            m.status === "Pending"
                              ? "pending"
                              : m.status === "In Progress"
                              ? "progress"
                              : "resolved"
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <FaEye
                          className="icon-view"
                          title="View"
                          onClick={() => setViewing(m)}
                        />
                        <FaEdit
                          className="icon-edit"
                          title="Edit Status"
                          onClick={() => {
                            setEditing(m);
                            setNewStatus(m.status);
                          }}
                        />
                        <FaTrash
                          className="icon-delete"
                          title="Delete"
                          onClick={() => handleDelete(m._id)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "analytics" && (
          <div className="analytics-container" id="messages-report-section">
            <div className="kpi-cards">
              <div className="card">
                <h4>Total Messages</h4>
                <p>{totalMessages}</p>
              </div>
              <div className="card">
                <h4>Pending</h4>
                <p>{pendingMessages}</p>
              </div>
              <div className="card">
                <h4>In Progress</h4>
                <p>{inProgressMessages}</p>
              </div>
              <div className="card">
                <h4>Resolved</h4>
                <p>{resolvedMessages}</p>
              </div>
            </div>

            <div className="charts-grid">
              <div className="chart-box chart-box-bar">
                <h4>Messages per Month</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barData}>
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3b4cca" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-box chart-box-pie">
                <h4>Messages by Status</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusPieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="value"
                      label
                    >
                      {statusPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="latest-table">
              <h3>Latest Messages</h3>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {latestMessages.length === 0 && (
                    <tr>
                      <td colSpan="5">No recent messages</td>
                    </tr>
                  )}
                  {latestMessages.map((m) => (
                    <tr key={m._id}>
                      <td>{m.fullName}</td>
                      <td>{m.email}</td>
                      <td>{m.phone || "-"}</td>
                      <td>{m.status}</td>
                      <td>{new Date(m.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          {/* 📥 Download PDF Button */}
            <div style={{ marginTop: "20px", textAlign: "left" }}>
              <button className="btn-report" onClick={generatePDF}>
                Download PDF Report
              </button>
            </div>
          </div>
        )}


        {/* View Modal */}
        {viewing && (
          <div className="modal-backdrop" onClick={() => setViewing(null)}>
            <div
              className="modal view-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <h3>Message from {viewing.fullName}</h3>
              <p>
                <strong>Email:</strong> {viewing.email}
              </p>
              <p>
                <strong>Phone:</strong> {viewing.phone || "-"}
              </p>
              <p>
                <strong>Date:</strong>{" "}
                {new Date(viewing.createdAt).toLocaleString()}
              </p>
              <div className="message-body">{viewing.message}</div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn cancel"
                  onClick={() => setViewing(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {editing && (
          <div className="modal-backdrop" onClick={() => setEditing(null)}>
            <div
              className="modal edit-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <h3>Edit Status</h3>
              <p>
                <strong>Customer:</strong> {editing.fullName}
              </p>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                <option>Pending</option>
                <option>In Progress</option>
                <option>Resolved</option>
              </select>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn save"
                  onClick={() => handleStatusUpdate(editing._id)}
                >
                  Save
                </button>
                <button
                  type="button"
                  className="btn cancel"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminDashboard>
  );
};

export default Messages;

export const fetchMessages = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/admin/messages");
    return res.data;
  } catch (err) {
    console.error(err);
    return [];
  }
};
