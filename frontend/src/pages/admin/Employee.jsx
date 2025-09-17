import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminDashboard from "./AdminDashboard";
import "../../styles/admin/Employee.css";

function Employee() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null); // null or the employee object
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    position: "",
    email: "",
    phone: "",
    salary: ""
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Fetch all employees
  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/employees");
      setEmployees(res.data);
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  // Search functionality
  const handleSearch = () => {
    if (!search) {
      fetchEmployees();
      return;
    }
    const filtered = employees.filter(
      (e) =>
        e.name?.toLowerCase().includes(search.toLowerCase()) ||
        e.position?.toLowerCase().includes(search.toLowerCase()) ||
        e.email?.toLowerCase().includes(search.toLowerCase()) ||
        e.phone?.includes(search)
    );
    setEmployees(filtered);
  };

  // Handle delete employee
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/employees/${id}`);
      fetchEmployees();
    } catch (err) {
      console.error("Delete error:", err.response?.data || err);
      alert("Failed to delete employee");
    }
  };

  // Handle input change for add employee form
  const handleNewEmployeeChange = (e) => {
    setNewEmployee({ ...newEmployee, [e.target.name]: e.target.value });
  };

  // Handle add employee
  const handleAddEmployee = async () => {
    const { name, position, email, phone, salary } = newEmployee;

    if (!name || !position || !email || !phone || !salary) {
      alert("Please fill all fields");
      return;
    }

    try {
      const payload = {
        name: name.trim(),
        position: position.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        salary: Number(salary),
      };

      await axios.post("http://localhost:5000/api/admin/employees", payload);

      fetchEmployees();
      setShowAddForm(false);
      setNewEmployee({ name: "", position: "", email: "", phone: "", salary: "" });
    } catch (err) {
      console.error("Add employee error:", err.response?.data || err);
      alert("Failed to add employee: " + (err.response?.data?.message || "Try again"));
    }
  };

   // ✅ EDIT HANDLER
  const handleUpdateEmployee = async (id) => {
    const { name, position, email, phone, salary } = editingEmployee;

    if (!name || !position || !email || !phone || !salary) {
      alert("Please fill all fields");
      return;
    }

    try {
      await axios.put(`http://localhost:5000/api/admin/employees/${id}`, {
        name: name.trim(),
        position: position.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        salary: Number(salary),
      });

      fetchEmployees();
      setEditingEmployee(null);
    } catch (err) {
      console.error("Update employee error:", err.response?.data || err);
      alert("Failed to update employee: " + (err.response?.data?.message || "Try again"));
    }
  };

  return (
    <AdminDashboard>
      <div className="employee-page">
        <h1>Employee Management</h1>

        {/* Search + Add */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, position, email, or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn-search" onClick={handleSearch}>Search</button>
          <button className="btn-add" onClick={() => setShowAddForm(true)}>+ Add Employee</button>
        </div>

        {/* Add Employee Modal */}
        {showAddForm && (
          <>
            <div className="modal-overlay" onClick={() => setShowAddForm(false)}></div>
            <div className="add-employee-form">
              <h3>Add New Employee</h3>
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={newEmployee.name}
                onChange={handleNewEmployeeChange}
              />
              <input
                type="text"
                name="position"
                placeholder="Position"
                value={newEmployee.position}
                onChange={handleNewEmployeeChange}
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={newEmployee.email}
                onChange={handleNewEmployeeChange}
              />
              <input
                type="text"
                name="phone"
                placeholder="Phone"
                value={newEmployee.phone}
                onChange={handleNewEmployeeChange}
              />
              <input
                type="number"
                name="salary"
                placeholder="Salary"
                value={newEmployee.salary}
                onChange={handleNewEmployeeChange}
              />
              <div className="form-buttons">
                <button className="btn-add" onClick={handleAddEmployee}>Add</button>
                <button className="btn-delete" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </div>
          </>
        )}
        {/* Edit Employee Modal */}
{editingEmployee && (
  <>
    <div className="modal-overlay" onClick={() => setEditingEmployee(null)}></div>
    <div className="add-employee-form">
      <h3>Edit Employee</h3>
      <input
        type="text"
        name="name"
        placeholder="Full Name"
        value={editingEmployee.name}
        onChange={(e) => setEditingEmployee({ ...editingEmployee, [e.target.name]: e.target.value })}
      />
      <input
        type="text"
        name="position"
        placeholder="Position"
        value={editingEmployee.position}
        onChange={(e) => setEditingEmployee({ ...editingEmployee, [e.target.name]: e.target.value })}
      />
      <input
        type="email"
        name="email"
        placeholder="Email"
        value={editingEmployee.email}
        onChange={(e) => setEditingEmployee({ ...editingEmployee, [e.target.name]: e.target.value })}
      />
      <input
        type="text"
        name="phone"
        placeholder="Phone"
        value={editingEmployee.phone}
        onChange={(e) => setEditingEmployee({ ...editingEmployee, [e.target.name]: e.target.value })}
      />
      <input
        type="number"
        name="salary"
        placeholder="Salary"
        value={editingEmployee.salary}
        onChange={(e) => setEditingEmployee({ ...editingEmployee, [e.target.name]: e.target.value })}
      />
      <div className="form-buttons">
        <button 
  className="btn-edit" 
  onClick={() => handleUpdateEmployee(editingEmployee._id)}
>
  Update
</button>

        <button className="btn-delete" onClick={() => setEditingEmployee(null)}>Cancel</button>
      </div>
    </div>
  </>
)}


        {/* Employees Table */}
        <table className="employee-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Position</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Salary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.length > 0 ? (
              employees.map((emp) => (
                <tr key={emp._id}>
                  <td>{emp.name}</td>
                  <td>{emp.position}</td>
                  <td>{emp.email}</td>
                  <td>{emp.phone}</td>
                  <td>Rs. {emp.salary.toLocaleString()}</td>
                  <td>
                    <button className="btn-edit" onClick={() => setEditingEmployee(emp)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(emp._id)}>Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6">No employees found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminDashboard>
  );
}

export default Employee;
