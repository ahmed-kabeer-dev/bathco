// src/pages/Users.jsx 
import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminDashboard from "./AdminDashboard";
import AddUserModal from "../../components/AddUserModal";
import "../../styles/admin/Users.css";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const handleSearch = () => {
    if (!search) {
      fetchUsers();
      return;
    }
    const filtered = users.filter(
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

  const handleAddUser = async (newUser) => {
    try {
      await axios.post("http://localhost:5000/api/admin/users", newUser);
      fetchUsers();
      setShowModal(false);
    } catch (err) {
      console.error("Add user error:", err);
    }
  };

  return (
    <AdminDashboard>
      <div className="users-page">
        <h1>User Management</h1>

        {/* Search Section */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, email, or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn-search" onClick={handleSearch}>Search</button>
          <button className="btn-add" onClick={() => setShowModal(true)}>+ Add User</button>
        </div>

        {/* Table */}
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
                    <button className="btn-edit">Edit</button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(user._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5">No users found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      {showModal && <AddUserModal onClose={() => setShowModal(false)} onSave={handleAddUser} />}
    </AdminDashboard>
  );
}

export default Users;
