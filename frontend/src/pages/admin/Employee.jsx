import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import AdminDashboard from "./AdminDashboard";
import "../../styles/admin/Employee.css";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";

function Employee() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [activeTab, setActiveTab] = useState("employees");
  const [newEmployee, setNewEmployee] = useState({
    name: "", position: "", email: "", phone: "", salary: ""
  });


  // Refs for charts
  const barChartRef = useRef();
  const pieChartRef = useRef();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/employees");
      setEmployees(res.data);
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  const handleSearch = () => {
    if (!search) return fetchEmployees();
    const filtered = employees.filter(
      (e) =>
        e.name?.toLowerCase().includes(search.toLowerCase()) ||
        e.position?.toLowerCase().includes(search.toLowerCase()) ||
        e.email?.toLowerCase().includes(search.toLowerCase()) ||
        e.phone?.includes(search)
    );
    setEmployees(filtered);
  };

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

  const handleNewEmployeeChange = (e) => {
    setNewEmployee({ ...newEmployee, [e.target.name]: e.target.value });
  };

  const handleAddEmployee = async () => {
    const { name, position, email, phone, salary } = newEmployee;
    if (!name || !position || !email || !phone || !salary) {
      alert("Please fill all fields");
      return;
    }
    try {
      await axios.post("http://localhost:5000/api/admin/employees", {
        name: name.trim(),
        position: position.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        salary: Number(salary),
      });
      fetchEmployees();
      setShowAddForm(false);
      setNewEmployee({ name: "", position: "", email: "", phone: "", salary: "" });
    } catch (err) {
      console.error("Add employee error:", err.response?.data || err);
      alert("Failed to add employee: " + (err.response?.data?.message || "Try again"));
    }
  };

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

  // Analytics
  const totalEmployees = employees.length;
  const totalSalary = employees.reduce((sum, e) => sum + (e.salary || 0), 0);
  const avgSalary = totalEmployees > 0 ? (totalSalary / totalEmployees).toFixed(2) : 0;

  const employeesByPosition = employees.reduce((acc, e) => {
    acc[e.position] = (acc[e.position] || 0) + 1;
    return acc;
  }, {});
  const positionData = Object.keys(employeesByPosition).map((pos) => ({
    name: pos,
    count: employeesByPosition[pos],
  }));

  const salaryDistribution = [
    { name: "< 50k", value: employees.filter((e) => e.salary < 50000).length },
    { name: "50k-100k", value: employees.filter((e) => e.salary >= 50000 && e.salary < 100000).length },
    { name: "100k-200k", value: employees.filter((e) => e.salary >= 100000 && e.salary < 200000).length },
    { name: "200k+", value: employees.filter((e) => e.salary >= 200000).length },
  ];
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

  // PDF generation including charts
 const generatePDF = async () => {
  try {
    const doc = new jsPDF("p", "pt", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // ===== HEADER =====
    doc.setFillColor(11, 103, 255);
    doc.rect(0, 0, pageWidth, 60, "F"); // Header background
    doc.setFontSize(24);
    doc.setTextColor("#fff");
    doc.setFont("helvetica", "bold");
    doc.text("Employee Report", 40, 38);

    // Date
    const date = new Date().toLocaleDateString();
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated on: ${date}`, pageWidth - 140, 38);

    // ===== SUMMARY BOX =====
    const boxY = 80;
    const boxHeight = 60;
    doc.setFillColor(240, 243, 255);
    doc.roundedRect(40, boxY, pageWidth - 80, boxHeight, 10, 10, "F"); // Rounded box
    doc.setFontSize(12);
    doc.setTextColor("#333");
    doc.setFont("helvetica", "bold");
    doc.text(`Total Employees: ${employees.length}`, 60, boxY + 20);
    doc.text(`Total Salary: Rs. ${totalSalary.toLocaleString()}`, 60, boxY + 35);
    doc.text(`Average Salary: Rs. ${avgSalary}`, 60, boxY + 50);

    // ===== EMPLOYEES TABLE =====
    autoTable(doc, {
      startY: boxY + boxHeight + 20,
      head: [["Name", "Position", "Salary"]],
      body: employees.map((e) => [
        e.name,
        e.position,
        `Rs. ${Number(e.salary).toLocaleString()}`
      ]),
      theme: "grid",
      headStyles: { fillColor: "#0b67ff", textColor: "#fff", fontStyle: "bold" },
      bodyStyles: { textColor: "#333" },
      alternateRowStyles: { fillColor: "#f2f2f2" },
      styles: { fontSize: 11, cellPadding: 6 },
      margin: { left: 40, right: 40 },
    });

    let chartY = doc.lastAutoTable.finalY + 30;

    // ===== CHARTS WITH HEADINGS =====
    const charts = document.querySelectorAll(".reports-charts .chart-box");
    for (let i = 0; i < charts.length; i++) {
      if (!charts[i]) continue;

      // Chart heading
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor("#0b67ff");
      doc.text(
        i === 0 ? "Salary Distribution (Pie Chart)" : "Salary by Position (Bar Chart)",
        40,
        chartY
      );
      chartY += 10;

      // Capture chart as image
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

    // ===== FOOTER =====
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor("#999");
      doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: "center" });
    }

    // ===== SAVE PDF =====
    doc.save("Employee_Report.pdf");
  } catch (err) {
    console.error("Error generating PDF:", err);
  }
};

  return (
    <AdminDashboard>
      
      <div className="employee-page">

        {/* Tabs */}
        <div className="tab-buttons">
          <button className={`tab-btn ${activeTab === "employees" ? "active" : ""}`} onClick={() => setActiveTab("employees")}>Employees</button>
          <button className={`tab-btn ${activeTab === "reports" ? "active" : ""}`} onClick={() => setActiveTab("reports")}>Reports & Analytics</button>
        </div>
        

        {/* Employees Tab */}
        {activeTab === "employees" && (
          <>
          {/* Search */}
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

      
            <h1>Employee Management</h1>
            {showAddForm && (
              <>
                <div className="modal-overlay" onClick={() => setShowAddForm(false)}></div>
                <div className="add-employee-form">
                  <h3>Add New Employee</h3>
                  <input type="text" name="name" placeholder="Full Name" value={newEmployee.name} onChange={handleNewEmployeeChange} />
                  <input type="text" name="position" placeholder="Position" value={newEmployee.position} onChange={handleNewEmployeeChange} />
                  <input type="email" name="email" placeholder="Email" value={newEmployee.email} onChange={handleNewEmployeeChange} />
                  <input type="text" name="phone" placeholder="Phone" value={newEmployee.phone} onChange={handleNewEmployeeChange} />
                  <input type="number" name="salary" placeholder="Salary" value={newEmployee.salary} onChange={handleNewEmployeeChange} />
                  <div className="form-buttons">
                    <button className="btn-add" onClick={handleAddEmployee}>Add</button>
                    <button className="btn-delete" onClick={() => setShowAddForm(false)}>Cancel</button>
                  </div>
                </div>
              </>
            )}

            {editingEmployee && (
              <>
                <div className="modal-overlay" onClick={() => setEditingEmployee(null)}></div>
                <div className="add-employee-form">
                  <h3>Edit Employee</h3>
                  <input type="text" name="name" value={editingEmployee.name} onChange={(e) => setEditingEmployee({ ...editingEmployee, [e.target.name]: e.target.value })} />
                  <input type="text" name="position" value={editingEmployee.position} onChange={(e) => setEditingEmployee({ ...editingEmployee, [e.target.name]: e.target.value })} />
                  <input type="email" name="email" value={editingEmployee.email} onChange={(e) => setEditingEmployee({ ...editingEmployee, [e.target.name]: e.target.value })} />
                  <input type="text" name="phone" value={editingEmployee.phone} onChange={(e) => setEditingEmployee({ ...editingEmployee, [e.target.name]: e.target.value })} />
                  <input type="number" name="salary" value={editingEmployee.salary} onChange={(e) => setEditingEmployee({ ...editingEmployee, [e.target.name]: e.target.value })} />
                  <div className="form-buttons">
                    <button className="btn-edit" onClick={() => handleUpdateEmployee(editingEmployee._id)}>Update</button>
                    <button className="btn-delete" onClick={() => setEditingEmployee(null)}>Cancel</button>
                  </div>
                </div>
              </>
            )}

            {/* Employee Table */}
            <div className="table-wrapper">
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
                  {employees.length > 0 ? employees.map((emp) => (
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
                  )) : <tr><td colSpan="6">No employees found</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Reports & Analytics Tab */}
        {activeTab === "reports" && (
          
          
          <div className="reports-section">
            <h2>Employee Analytics</h2>
            <div className="reports-metrics">
              <div className="card"><h3>Total Employees</h3><p>{totalEmployees}</p></div>
              <div className="card"><h3>Total Salary (Rs.)</h3><p>{totalSalary.toLocaleString()}</p></div>
              <div className="card"><h3>Average Salary</h3><p>{avgSalary}</p></div>
            </div>

            <div className="reports-charts">
              <div className="chart-box" ref={barChartRef}>
                <h3>Employees by Position</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={positionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0b67ff" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-box" ref={pieChartRef}>
                <h3>Salary Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={salaryDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                      {salaryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="latest-employees">
              <h3>Latest Added Employees</h3>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Position</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.slice(-5).reverse().map((emp) => (
                    <tr key={emp._id}>
                      <td>{emp.name}</td>
                      <td>{emp.position}</td>
                      <td>{emp.email}</td>
                      <td>{emp.phone}</td>
                      <td>Rs. {emp.salary.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="download-report">
              <button className="btn-report" onClick={generatePDF}> Download PDF Report</button>
            </div>
          </div>
        )}
      </div>
    </AdminDashboard>
  );
}

export default Employee;

export const fetchEmployees = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/admin/employees");
    return res.data;
  } catch (err) {
    console.error(err);
    return [];
  }
};

