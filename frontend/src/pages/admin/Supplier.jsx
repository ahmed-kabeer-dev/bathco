import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminDashboard from "./AdminDashboard";
import "../../styles/admin/Supplier.css"; // Reuse CSS

function Supplier() {
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [newSupplier, setNewSupplier] = useState({
    name: "",
    itemSupplied: "",
    date: "",
    payment: "Pending",
    totalAmount: ""
  });

  useEffect(() => {
    fetchSuppliers();
  }, []);

  // Fetch all suppliers
  const fetchSuppliers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/suppliers");
      setSuppliers(res.data);
    } catch (err) {
      console.error("Error fetching suppliers:", err);
    }
  };

  // Search suppliers
  const handleSearch = () => {
    if (!search) return fetchSuppliers();
    const filtered = suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.itemSupplied.toLowerCase().includes(search.toLowerCase()) ||
        s.payment.toLowerCase().includes(search.toLowerCase())
    );
    setSuppliers(filtered);
  };

  // Delete supplier
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/suppliers/${id}`);
      fetchSuppliers();
    } catch (err) {
      console.error("Delete error:", err.response?.data || err);
      alert("Failed to delete supplier");
    }
  };

  // Handle input change for add supplier form
  const handleNewSupplierChange = (e) => {
    setNewSupplier({ ...newSupplier, [e.target.name]: e.target.value });
  };

  // Add supplier
  const handleAddSupplier = async () => {
    const { name, itemSupplied, date, payment, totalAmount } = newSupplier;
    if (!name || !itemSupplied || !date || !payment || !totalAmount) {
      alert("Please fill all fields");
      return;
    }
    try {
      await axios.post("http://localhost:5000/api/admin/suppliers", {
        name: name.trim(),
        itemSupplied: itemSupplied.trim(),
        date,
        payment,
        totalAmount: Number(totalAmount),
      });
      fetchSuppliers();
      setShowAddForm(false);
      setNewSupplier({ name: "", itemSupplied: "", date: "", payment: "Pending", totalAmount: "" });
    } catch (err) {
      console.error("Add supplier error:", err.response?.data || err);
      alert("Failed to add supplier");
    }
  };

  // Update supplier
  const handleUpdateSupplier = async (id) => {
    const { name, itemSupplied, date, payment, totalAmount } = editingSupplier;
    if (!name || !itemSupplied || !date || !payment || !totalAmount) {
      alert("Please fill all fields");
      return;
    }
    try {
      await axios.put(`http://localhost:5000/api/admin/suppliers/${id}`, {
        name: name.trim(),
        itemSupplied: itemSupplied.trim(),
        date,
        payment,
        totalAmount: Number(totalAmount),
      });
      fetchSuppliers();
      setEditingSupplier(null);
    } catch (err) {
      console.error("Update supplier error:", err.response?.data || err);
      alert("Failed to update supplier");
    }
  };

  return (
    <AdminDashboard>
      <div className="supplier-page">
        <h1>Supplier Management</h1>

        {/* Search + Add */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, item, or payment"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="btn-search" onClick={handleSearch}>Search</button>
          <button className="btn-add" onClick={() => setShowAddForm(true)}>+ Add Supplier</button>
        </div>

        {/* Add Supplier Modal */}
        {showAddForm && (
          <>
            <div className="modal-overlay" onClick={() => setShowAddForm(false)}></div>
            <div className="add-supplier-form">
              <h3>Add Supplier</h3>
              <input type="text" name="name" placeholder="Supplier Name" value={newSupplier.name} onChange={handleNewSupplierChange}/>
              <input type="text" name="itemSupplied" placeholder="Item Supplied" value={newSupplier.itemSupplied} onChange={handleNewSupplierChange}/>
              <input type="date" name="date" placeholder="Date" value={newSupplier.date} onChange={handleNewSupplierChange}/>
              <select type="payment" name="payment" placeholder="Payment" value={newSupplier.payment} onChange={handleNewSupplierChange}>
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
              </select>
              <input type="number" name="totalAmount" placeholder="Total Amount" value={newSupplier.totalAmount} onChange={handleNewSupplierChange}/>
              <div className="form-buttons">
                <button className="btn-add" onClick={handleAddSupplier}>Add</button>
                <button className="btn-delete" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </div>
          </>
        )}

        {/* Edit Supplier Modal */}
        {editingSupplier && (
          <>
            <div className="modal-overlay" onClick={() => setEditingSupplier(null)}></div>
            <div className="add-supplier-form">
              <h3>Edit Supplier</h3>
              <input type="text" name="name" placeholder="Supplier Name" value={editingSupplier.name} onChange={e => setEditingSupplier({ ...editingSupplier, [e.target.name]: e.target.value })}/>
              <input type="text" name="itemSupplied" placeholder="Item Supplied" value={editingSupplier.itemSupplied} onChange={e => setEditingSupplier({ ...editingSupplier, [e.target.name]: e.target.value })}/>
              <input type="date" name="date" value={editingSupplier.date.slice(0,10)} onChange={e => setEditingSupplier({ ...editingSupplier, [e.target.name]: e.target.value })}/>
             <select
  className="payment-select"
  name="payment"
  value={editingSupplier.payment}   // ✅ correct binding
  onChange={e =>
    setEditingSupplier({ ...editingSupplier, [e.target.name]: e.target.value })
  }
>
  <option value="Pending">Pending</option>
  <option value="Paid">Paid</option>
</select>

              <input type="number" name="totalAmount" placeholder="Total Amount" value={editingSupplier.totalAmount} onChange={e => setEditingSupplier({ ...editingSupplier, [e.target.name]: e.target.value })}/>
              <div className="form-buttons">
                <button className="btn-edit" onClick={() => handleUpdateSupplier(editingSupplier._id)}>Update</button>
                <button className="btn-delete" onClick={() => setEditingSupplier(null)}>Cancel</button>
              </div>
            </div>
          </>
        )}

        {/* Suppliers Table */}
        <table className="supplier-table">
          <thead>
            <tr>
              <th>Supplier Name</th>
              <th>Item Supplied</th>
              <th>Date</th>
              <th>Payment</th>
              <th>Total Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.length > 0 ? (
              suppliers.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  <td>{s.itemSupplied}</td>
                  <td>{new Date(s.date).toLocaleDateString()}</td>
                  <td>
                  <span className={`status-circle ${s.payment === "Pending" ? "status-pending" : "status-paid"}`}></span>
                      {s.payment}
                  </td>

                  <td>Rs. {Number(s.totalAmount).toLocaleString()}</td>
                  <td>
                    <button
  className="btn-edit"
  onClick={() =>
    setEditingSupplier({
      _id: s._id,
      name: s.name,
      itemSupplied: s.itemSupplied,
      date: s.date,
      payment: s.payment || "Pending",  // fallback if empty
      totalAmount: s.totalAmount
    })
  }
>
  Edit
</button>

                    <button className="btn-delete" onClick={() => handleDelete(s._id)}>Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6">No suppliers found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminDashboard>
  );
}

export default Supplier;
