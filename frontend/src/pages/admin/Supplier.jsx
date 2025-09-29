import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import AdminDashboard from "./AdminDashboard";
import "../../styles/admin/Supplier.css";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";

function Supplier() {
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [newSupplier, setNewSupplier] = useState({ name: "", itemSupplied: "", date: "", payment: "Pending", totalAmount: "" });
  const [activeTab, setActiveTab] = useState("suppliers");

  const paymentChartRef = useRef();
  const itemsChartRef = useRef();

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/suppliers");
      setSuppliers(res.data);
    } catch (err) {
      console.error("Error fetching suppliers:", err);
    }
  };

  const handleSearch = () => {
    if (!search) return fetchSuppliers();
    const filtered = suppliers.filter(
      s => s.name.toLowerCase().includes(search.toLowerCase()) ||
           s.itemSupplied.toLowerCase().includes(search.toLowerCase()) ||
           s.payment.toLowerCase().includes(search.toLowerCase())
    );
    setSuppliers(filtered);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/suppliers/${id}`);
      fetchSuppliers();
    } catch (err) {
      console.error(err);
      alert("Failed to delete supplier");
    }
  };

  const handleNewSupplierChange = (e) => setNewSupplier({ ...newSupplier, [e.target.name]: e.target.value });

  const handleAddSupplier = async () => {
    const { name, itemSupplied, date, payment, totalAmount } = newSupplier;
    if (!name || !itemSupplied || !date || !payment || !totalAmount) return alert("Please fill all fields");
    try {
      await axios.post("http://localhost:5000/api/admin/suppliers", { name: name.trim(), itemSupplied: itemSupplied.trim(), date, payment, totalAmount: Number(totalAmount) });
      fetchSuppliers();
      setShowAddForm(false);
      setNewSupplier({ name: "", itemSupplied: "", date: "", payment: "Pending", totalAmount: "" });
    } catch (err) {
      console.error(err);
      alert("Failed to add supplier");
    }
  };

  const handleUpdateSupplier = async (id) => {
    const { name, itemSupplied, date, payment, totalAmount } = editingSupplier;
    if (!name || !itemSupplied || !date || !payment || !totalAmount) return alert("Please fill all fields");
    try {
      await axios.put(`http://localhost:5000/api/admin/suppliers/${id}`, { name: name.trim(), itemSupplied: itemSupplied.trim(), date, payment, totalAmount: Number(totalAmount) });
      fetchSuppliers();
      setEditingSupplier(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update supplier");
    }
  };

  // Reports calculations
  const totalSuppliers = suppliers.length;
  const totalPending = suppliers.filter(s => s.payment === "Pending").reduce((sum, s) => sum + Number(s.totalAmount), 0);
  const totalPaid = suppliers.filter(s => s.payment === "Paid").reduce((sum, s) => sum + Number(s.totalAmount), 0);

  const suppliersByPayment = ["Pending", "Paid"].map(status => ({
    name: status,
    value: suppliers.filter(s => s.payment === status).length
  }));

  const itemsCount = suppliers.reduce((acc, s) => { acc[s.itemSupplied] = (acc[s.itemSupplied] || 0) + 1; return acc; }, {});
  const itemsData = Object.keys(itemsCount).map(k => ({ name: k, count: itemsCount[k] }));
  const COLORS = ["#FFBB28", "#00C49F", "#0088FE", "#FF8042"];

  // PDF generation
  const generatePDF = async () => {
    try {
      const doc = new jsPDF("p", "pt", "a4");
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      doc.setFillColor(11,103,255);
      doc.rect(0,0,pageWidth,60,"F");
      doc.setFontSize(24);
      doc.setTextColor("#fff");
      doc.text("Supplier Report", 40, 38);
      doc.setFontSize(10);
      doc.setTextColor("#fff");
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - 140, 38);

      // Summary
      const boxY = 80;
      doc.setFillColor(240,243,255);
      doc.roundedRect(40, boxY, pageWidth - 80, 60, 10, 10, "F");
      doc.setFontSize(12);
      doc.setTextColor("#333");
      doc.text(`Total Suppliers: ${totalSuppliers}`, 60, boxY + 20);
      doc.text(`Total Pending Amount: Rs. ${totalPending.toLocaleString()}`, 60, boxY + 35);
      doc.text(`Total Paid Amount: Rs. ${totalPaid.toLocaleString()}`, 60, boxY + 50);

      // Table
      autoTable(doc, {
        startY: boxY + 80,
        head: [["Name", "Item Supplied", "Payment", "Total Amount", "Date"]],
        body: suppliers.map(s => [s.name, s.itemSupplied, s.payment, `Rs. ${Number(s.totalAmount).toLocaleString()}`, new Date(s.date).toLocaleDateString()]),
        theme: "grid",
        headStyles: { fillColor: "#0b67ff", textColor: "#fff" },
        margin: { left: 40, right: 40 },
      });

      let chartY = doc.lastAutoTable.finalY + 20;
      const charts = document.querySelectorAll(".reports-charts .chart-box");
      for (let i = 0; i < charts.length; i++) {
        if (!charts[i]) continue;
        const canvas = await html2canvas(charts[i], { scale: 2, backgroundColor: "#fff" });
        const imgData = canvas.toDataURL("image/png");
        const pdfWidth = pageWidth - 80;
        const imgProps = doc.getImageProperties(imgData);
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        if (chartY + pdfHeight > pageHeight - 40) { doc.addPage(); chartY = 60; }
        doc.addImage(imgData, "PNG", 40, chartY, pdfWidth, pdfHeight);
        chartY += pdfHeight + 20;
      }

      doc.save("Supplier_Report.pdf");
    } catch(err) { console.error(err); }
  };

  return (
    <AdminDashboard>
      <div className="supplier-page">
        <h1>Supplier Management</h1>

        {/* Tabs */}
        <div className="tab-buttons">
          <button className={`tab-btn ${activeTab === "suppliers" ? "active" : ""}`} onClick={()=>setActiveTab("suppliers")}>Suppliers</button>
          <button className={`tab-btn ${activeTab === "reports" ? "active" : ""}`} onClick={()=>setActiveTab("reports")}>Reports & Analytics</button>
        </div>

        {/* Suppliers Tab */}
        {activeTab === "suppliers" && (
          <>
            {/* Search & Add */}
            <div className="search-box">
              <input type="text" placeholder="Search by name, item, or payment" value={search} onChange={e=>setSearch(e.target.value)}/>
              <button className="btn-search" onClick={handleSearch}>Search</button>
              <button className="btn-add" onClick={()=>setShowAddForm(true)}>+ Add Supplier</button>
            </div>
            {/* Add/Edit modals + Table (same as existing Supplier.jsx) */}
             {/* Add Supplier Modal */}
    {showAddForm && (
      <>
        <div className="modal-overlay" onClick={()=>setShowAddForm(false)}></div>
        <div className="add-supplier-form">
          <h3>Add Supplier</h3>
          <input type="text" name="name" placeholder="Supplier Name" value={newSupplier.name} onChange={handleNewSupplierChange}/>
          <input type="text" name="itemSupplied" placeholder="Item Supplied" value={newSupplier.itemSupplied} onChange={handleNewSupplierChange}/>
          <input type="date" name="date" value={newSupplier.date} onChange={handleNewSupplierChange}/>
          <select name="payment" value={newSupplier.payment} onChange={handleNewSupplierChange}>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
          </select>
          <input type="number" name="totalAmount" placeholder="Total Amount" value={newSupplier.totalAmount} onChange={handleNewSupplierChange}/>
          <div className="form-buttons">
            <button className="btn-add" onClick={handleAddSupplier}>Add</button>
            <button className="btn-delete" onClick={()=>setShowAddForm(false)}>Cancel</button>
          </div>
        </div>
      </>
    )}

    {/* Edit Supplier Modal */}
    {editingSupplier && (
      <>
        <div className="modal-overlay" onClick={()=>setEditingSupplier(null)}></div>
        <div className="add-supplier-form">
          <h3>Edit Supplier</h3>
          <input type="text" name="name" value={editingSupplier.name} onChange={e=>setEditingSupplier({...editingSupplier, [e.target.name]: e.target.value})}/>
          <input type="text" name="itemSupplied" value={editingSupplier.itemSupplied} onChange={e=>setEditingSupplier({...editingSupplier, [e.target.name]: e.target.value})}/>
          <input type="date" name="date" value={editingSupplier.date.slice(0,10)} onChange={e=>setEditingSupplier({...editingSupplier, [e.target.name]: e.target.value})}/>
          <select name="payment" value={editingSupplier.payment} onChange={e=>setEditingSupplier({...editingSupplier, [e.target.name]: e.target.value})}>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
          </select>
          <input type="number" name="totalAmount" value={editingSupplier.totalAmount} onChange={e=>setEditingSupplier({...editingSupplier, [e.target.name]: e.target.value})}/>
          <div className="form-buttons">
            <button className="btn-edit" onClick={()=>handleUpdateSupplier(editingSupplier._id)}>Update</button>
            <button className="btn-delete" onClick={()=>setEditingSupplier(null)}>Cancel</button>
          </div>
        </div>
      </>
    )}

    {/* Supplier Table */}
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
        {suppliers.length > 0 ? suppliers.map(s => (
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
              <button className="btn-edit" onClick={()=>setEditingSupplier(s)}>Edit</button>
              <button className="btn-delete" onClick={()=>handleDelete(s._id)}>Delete</button>
            </td>
          </tr>
        )) : (
          <tr><td colSpan="6">No suppliers found</td></tr>
        )}
      </tbody>
    </table>
  </>
)}

        {/* Reports Tab */}
        {activeTab === "reports" && (
          <div className="reports-section">
            <div className="reports-metrics">
              <div className="report-card"><h3>Total Suppliers</h3><p>{totalSuppliers}</p></div>
              <div className="report-card"><h3>Total Pending Amount</h3><p>Rs. {totalPending.toLocaleString()}</p></div>
              <div className="report-card"><h3>Total Paid Amount</h3><p>Rs. {totalPaid.toLocaleString()}</p></div>
            </div>

            <div className="reports-charts">
              <div className="chart-box" ref={paymentChartRef}>
                <h4>Suppliers by Payment Status</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={suppliersByPayment} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {suppliersByPayment.map((entry,index)=><Cell key={index} fill={COLORS[index%COLORS.length]}/>)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-box" ref={itemsChartRef}>
                <h4>Items Supplied Count</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={itemsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name"/>
                    <YAxis/>
                    <Tooltip/>
                    <Bar dataKey="count" fill="#0b67ff"/>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            

            <div className="latest-suppliers">
              <h3>Latest Suppliers</h3>
              <table className="supplier-table">
                <thead>
                  <tr><th>Name</th><th>Item Supplied</th><th>Payment</th><th>Total Amount</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {suppliers.slice(-5).reverse().map(s=>(
                    <tr key={s._id}>
                      <td>{s.name}</td>
                      <td>{s.itemSupplied}</td>
                      <td>{s.payment}</td>
                      <td>Rs. {Number(s.totalAmount).toLocaleString()}</td>
                      <td>{new Date(s.date).toLocaleDateString()}</td>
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

export default Supplier;
