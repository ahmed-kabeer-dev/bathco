import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import AdminDashboard from "./AdminDashboard";
import "../../styles/admin/Orders.css";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";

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
  const [activeTab, setActiveTab] = useState("orders");

  const statusChartRef = useRef();
  const productChartRef = useRef();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/orders");
      setOrders(res.data);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  const handleSearch = () => {
    if (!search) return fetchOrders();
    const filtered = orders.filter(
      (o) =>
        o.productName?.toLowerCase().includes(search.toLowerCase()) ||
        o.customerName?.toLowerCase().includes(search.toLowerCase()) ||
        o.orderId?.toString().includes(search)
    );
    setOrders(filtered);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/orders/${id}`);
      fetchOrders();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${id}`, { status: newStatus });
      fetchOrders();
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  const handleNewOrderChange = (e) => {
    setNewOrder({ ...newOrder, [e.target.name]: e.target.value });
  };

  const handleAddOrder = async () => {
    if (!newOrder.orderId || !newOrder.productName || !newOrder.customerName || !newOrder.quantity || !newOrder.totalAmount) {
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
      setSearch("");
      setShowAddForm(false);
      setNewOrder({ orderId: "", productName: "", customerName: "", quantity: "", totalAmount: "" });
    } catch (err) {
      console.error("Add order error:", err.response?.data || err.message);
      alert("Failed to add order: " + (err.response?.data?.message || "Try again"));
    }
  };

  // Analytics calculations
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const avgOrderValue = totalOrders ? (totalRevenue / totalOrders).toFixed(2) : 0;

  const ordersByStatus = ["Pending", "Delivered", "Canceled"].map(status => ({
    name: status,
    value: orders.filter(o => o.status === status).length
  }));
  const ordersByProduct = orders.reduce((acc, o) => {
    acc[o.productName] = (acc[o.productName] || 0) + 1;
    return acc;
  }, {});
  const productData = Object.keys(ordersByProduct).map(p => ({ name: p, count: ordersByProduct[p] }));
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

  // PDF generation
  const generatePDF = async () => {
    try {
      const doc = new jsPDF("p", "pt", "a4");
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // Header
      doc.setFillColor(11, 103, 255);
      doc.rect(0, 0, pageWidth, 60, "F");
      doc.setFontSize(24);
      doc.setTextColor("#fff");
      doc.setFont("helvetica", "bold");
      doc.text("Orders Report", 40, 38);
      const date = new Date().toLocaleDateString();
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`Generated on: ${date}`, pageWidth - 140, 38);

      // Summary box
      const boxY = 80;
      const boxHeight = 60;
      doc.setFillColor(240, 243, 255);
      doc.roundedRect(40, boxY, pageWidth - 80, boxHeight, 10, 10, "F");
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor("#333");
      doc.text(`Total Orders: ${totalOrders}`, 60, boxY + 20);
      doc.text(`Total Revenue: Rs. ${totalRevenue.toLocaleString()}`, 60, boxY + 35);
      doc.text(`Avg Order Value: Rs. ${avgOrderValue}`, 60, boxY + 50);

      // Orders table
      autoTable(doc, {
        startY: boxY + boxHeight + 20,
        head: [["Product", "Customer", "Status", "Quantity", "Total Amount"]],
        body: orders.map(o => [
          o.productName, o.customerName, o.status, o.quantity, `Rs. ${Number(o.totalAmount).toLocaleString()}`
        ]),
        theme: "grid",
        headStyles: { fillColor: "#0b67ff", textColor: "#fff", fontStyle: "bold" },
        bodyStyles: { textColor: "#333" },
        alternateRowStyles: { fillColor: "#f2f2f2" },
        styles: { fontSize: 11, cellPadding: 6 },
        margin: { left: 40, right: 40 },
      });

      let chartY = doc.lastAutoTable.finalY + 30;
      const charts = document.querySelectorAll(".reports-charts .chart-box");
      for (let i = 0; i < charts.length; i++) {
        if (!charts[i]) continue;
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor("#0b67ff");
        doc.text(
          i === 0 ? "Orders by Status" : "Orders by Product",
          40, chartY
        );
        chartY += 10;
        const canvas = await html2canvas(charts[i], { scale: 2, backgroundColor: "#fff" });
        const imgData = canvas.toDataURL("image/png");
        const pdfWidth = pageWidth - 80;
        const imgProps = doc.getImageProperties(imgData);
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        if (chartY + pdfHeight > pageHeight - 40) {
          doc.addPage();
          chartY = 60;
        }
        doc.addImage(imgData, "PNG", 40, chartY, pdfWidth, pdfHeight);
        chartY += pdfHeight + 30;
      }

      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor("#999");
        doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: "center" });
      }

      doc.save("Orders_Report.pdf");
    } catch (err) {
      console.error("Error generating PDF:", err);
    }
  };

  return (
    <AdminDashboard>
      <div className="orders-page">
        <h1>Order Management</h1>

        {/* Tabs */}
        <div className="tab-buttons">
          <button className={`tab-btn ${activeTab === "orders" ? "active" : ""}`} onClick={() => setActiveTab("orders")}>Orders</button>
          <button className={`tab-btn ${activeTab === "reports" ? "active" : ""}`} onClick={() => setActiveTab("reports")}>Reports & Analytics</button>
        </div>

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <>
            <div className="search-box">
              <input type="text" placeholder="Search by product, customer, or order ID" value={search} onChange={e => setSearch(e.target.value)} />
              <button className="btn-search" onClick={handleSearch}>Search</button>
              <button className="btn-add" onClick={() => setShowAddForm(true)}>+ Add Order</button>
            </div>

            {showAddForm && (
              <>
                <div className="modal-overlay" onClick={() => setShowAddForm(false)}></div>
                <div className="add-order-form">
                  <h3>Add New Order</h3>
                  <input type="number" name="orderId" placeholder="Order ID" value={newOrder.orderId} onChange={handleNewOrderChange} />
                  <input type="text" name="productName" placeholder="Product Name" value={newOrder.productName} onChange={handleNewOrderChange} />
                  <input type="text" name="customerName" placeholder="Customer Name" value={newOrder.customerName} onChange={handleNewOrderChange} />
                  <input type="number" name="quantity" placeholder="Quantity" value={newOrder.quantity} onChange={handleNewOrderChange} />
                  <input type="number" name="totalAmount" placeholder="Total Amount" value={newOrder.totalAmount} onChange={handleNewOrderChange} />
                  <div className="form-buttons">
                    <button className="btn-add" onClick={handleAddOrder}>Add</button>
                    <button className="btn-delete" onClick={() => setShowAddForm(false)}>Cancel</button>
                  </div>
                </div>
              </>
            )}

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
                {orders.length > 0 ? orders.map(order => (
                  <tr key={order._id}>
                    <td>{order.productName}</td>
                    <td>{order.orderId}</td>
                    <td>{order.customerName}</td>
                    <td>{order.quantity}</td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td><span className={`status ${order.status.toLowerCase()}`}>{order.status}</span></td>
                    <td>Rs. {order.totalAmount.toLocaleString()}</td>
                    <td>
                      <button className="btn-edit" onClick={() => handleStatusUpdate(order._id, order.status === "Pending" ? "Delivered" : "Pending")}>Edit</button>
                      <button className="btn-delete" onClick={() => handleDelete(order._id)}>Delete</button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="8">No orders found</td></tr>
                )}
              </tbody>
            </table>
          </>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && (
          <div className="reports-section">
            <div className="reports-metrics">
              <div className="report-card">
                <h3>Total Orders</h3>
                <p>{totalOrders}</p>
              </div>
              <div className="report-card">
                <h3>Total Revenue</h3>
                <p>Rs. {totalRevenue.toLocaleString()}</p>
              </div>
              <div className="report-card">
                <h3>Avg Order Value</h3>
                <p>Rs. {avgOrderValue}</p>
              </div>
            </div>

            <div className="reports-charts">
              <div className="chart-box" ref={statusChartRef}>
                <h4>Orders by Status</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={ordersByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                      {ordersByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-box" ref={productChartRef}>
                <h4>Orders by Product</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={productData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0b67ff" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          

            <div className="latest-orders">
              <h3>Latest Orders</h3>
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Quantity</th>
                    <th>Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(-5).reverse().map(order => (
                    <tr key={order._id}>
                      <td>{order.productName}</td>
                      <td>{order.customerName}</td>
                      <td>{order.status}</td>
                      <td>{order.quantity}</td>
                      <td>Rs. {order.totalAmount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
             <div className="download-report">
              <button className="btn-report" onClick={generatePDF}>Download PDF Report</button>
              </div>
          </div>

          
        )}

      </div>
    </AdminDashboard>
  );
}

export default Orders;

export const fetchOrders = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/orders");
    return res.data;
  } catch (err) {
    console.error(err);
    return [];
  }
};

