import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminDashboard from "./AdminDashboard"; // Admin wrapper
import "../../styles/admin/Messages.css";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [q, setQ] = useState("");
  const [viewing, setViewing] = useState(null);
  const [loading, setLoading] = useState(false);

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

  const openView = (msg) => setViewing(msg);
  const closeView = () => setViewing(null);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await axios.put(`${API}/api/admin/messages/admin/${id}`, { status: newStatus });
      setMessages(messages.map(m => m._id === id ? res.data : m));
    } catch (err) {
      console.error("Status update failed:", err);
      alert("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this message?")) return;
    try {
      await axios.delete(`${API}/api/admin/messages/admin/${id}`);
      setMessages(messages.filter(m => m._id !== id));
    } catch (err) {
      console.error("Delete message failed:", err);
      alert("Failed to delete");
    }
  };

  return (
    <AdminDashboard>
      <div className="admin-messages-page">
        <div className="messages-header">
          <h2>Messages</h2>
          <form onSubmit={handleSearch} className="messages-search">
            <input placeholder="Search name, email or phone..." value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit">Search</button>
          </form>
        </div>

        <div className="messages-table-wrap">
          <table className="messages-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Phone Number</th>
                <th>Message</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan="7">Loading...</td></tr>
              )}
              {!loading && messages.length === 0 && (
                <tr><td colSpan="7">No messages found.</td></tr>
              )}
              {messages.map((m) => (
                <tr key={m._id}>
                  <td>{m.fullName}</td>
                  <td>{m.email}</td>
                  <td>{m.phone || "-"}</td>
                  <td>
                    <button className="view-btn" onClick={() => openView(m)}>View</button>
                  </td>
                  <td>{new Date(m.createdAt).toLocaleString()}</td>
                  <td>
                    <select
                      value={m.status}
                      onChange={(e) => handleStatusChange(m._id, e.target.value)}
                      className="status-select"
                    >
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                    </select>
                  </td>
                  <td>
                    <button className="delete-btn" onClick={() => handleDelete(m._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* View modal */}
        {viewing && (
          <div className="view-backdrop" onClick={closeView}>
            <div className="view-modal" onClick={(e) => e.stopPropagation()}>
              <h3>Message from {viewing.fullName}</h3>
              <p><strong>Email:</strong> {viewing.email}</p>
              <p><strong>Phone:</strong> {viewing.phone || "-"}</p>
              <div className="message-body">
                {viewing.message}
              </div>
              <div className="view-actions">
                <button onClick={closeView} className="btn close">Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminDashboard>
  );
};

export default Messages;
