import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminDashboard from "./AdminDashboard";
import "../../styles/admin/Orders.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newOrder, setNewOrder] = useState({
    orderId: "",
    productName: "",
    customerName: "",
    quantity: "",
    totalAmount: "",
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/orders");
      setOrders(res.data);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  // Handle search
  const handleSearch = () => {
    if (!search) {
      fetchOrders();
      return;
    }
    const filtered = orders.filter(
      (o) =>
        o.productName?.toLowerCase().includes(search.toLowerCase()) ||
        o.customerName?.toLowerCase().includes(search.toLowerCase()) ||
        o.orderId?.toString().includes(search)
    );
    setOrders(filtered);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/orders/${id}`);
      fetchOrders();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  // Handle status update
  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${id}`, {
        status: newStatus,
      });
      fetchOrders();
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  // Handle new order input change
  const handleNewOrderChange = (e) => {
    setNewOrder({ ...newOrder, [e.target.name]: e.target.value });
  };

  // Handle add order
  const handleAddOrder = async () => {
    if (
      !newOrder.orderId ||
      !newOrder.productName ||
      !newOrder.customerName ||
      !newOrder.quantity ||
      !newOrder.totalAmount
    ) {
      alert("Please fill all fields");
      return;
    }

    try {
      const orderData = {
        ...newOrder,
        orderId: Number(newOrder.orderId),
        quantity: Number(newOrder.quantity),
        totalAmount: Number(newOrder.totalAmount),
      };

      await axios.post("http://localhost:5000/api/orders", orderData);
      fetchOrders();
      setSearch(""); // Reset search
      setShowAddForm(false);
      setNewOrder({
        orderId: "",
        productName: "",
        customerName: "",
        quantity: "",
        totalAmount: "",
      });
    } catch (err) {
      console.error("Add order error:", err.response?.data || err.message);
      alert(
        "Failed to add order: " +
          (err.response?.data?.message || "Try again")
      );
    }
  };

  return (
    <AdminDashboard>
      <div className="orders-page">
        <h1>All Orders</h1>

        {/* Search & Add Button */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by product, customer, or order ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn-search" onClick={handleSearch}>
            Search
          </button>
          <button className="btn-add" onClick={() => setShowAddForm(true)}>
            + Add Order
          </button>
        </div>

        {/* Add Order Modal */}
        {showAddForm && (
          <>
            <div
              className="modal-overlay"
              onClick={() => setShowAddForm(false)}
            ></div>
            <div className="add-order-form">
              <h3>Add New Order</h3>
              <input
                type="number"
                name="orderId"
                placeholder="Order ID"
                value={newOrder.orderId}
                onChange={handleNewOrderChange}
              />
              <input
                type="text"
                name="productName"
                placeholder="Product Name"
                value={newOrder.productName}
                onChange={handleNewOrderChange}
              />
              <input
                type="text"
                name="customerName"
                placeholder="Customer Name"
                value={newOrder.customerName}
                onChange={handleNewOrderChange}
              />
              <input
                type="number"
                name="quantity"
                placeholder="Quantity"
                value={newOrder.quantity}
                onChange={handleNewOrderChange}
              />
              <input
                type="number"
                name="totalAmount"
                placeholder="Total Amount"
                value={newOrder.totalAmount}
                onChange={handleNewOrderChange}
              />
              <div className="form-buttons">
                <button className="btn-add" onClick={handleAddOrder}>
                  Add
                </button>
                <button
                  className="btn-delete"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </>
        )}

        {/* Orders Table */}
        <table className="orders-table">
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Order ID</th>
              <th>Customer Name</th>
              <th>Quantity</th>
              <th>Date</th>
              <th>Status</th>
              <th>Total Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr key={order._id}>
                  <td>{order.productName}</td>
                  <td>{order.orderId}</td>
                  <td>{order.customerName}</td>
                  <td>{order.quantity}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`status ${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>Rs. {order.totalAmount.toLocaleString()}</td>
                  <td>
                    <button
                      className="btn-edit"
                      onClick={() =>
                        handleStatusUpdate(
                          order._id,
                          order.status === "Pending"
                            ? "Delivered"
                            : "Pending"
                        )
                      }
                    >
                      Edit
                    </button>
                    
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(order._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8">No orders found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminDashboard>
  );
}

export default Orders;
