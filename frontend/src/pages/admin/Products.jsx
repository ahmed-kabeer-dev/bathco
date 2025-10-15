// frontend/src/pages/admin/Products.jsx
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import "../../styles/admin/Products.css";
import AdminDashboard from "./AdminDashboard";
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
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const emptyForm = {
  name: "",
  productId: "",
  category: "bathware",
  price: "",
  oldPrice: "",
  discountLabel: "",
  imgUrl: "",
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const fileRef = useRef();
  const [activeTab, setActiveTab] = useState("products");

  // ✅ Fetch products
  const fetchProducts = async (search = "") => {
    try {
      const res = await axios.get(`${API}/api/admin/products`, {
        params: search ? { q: search } : {},
      });
      setProducts(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch products");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(q);
  };
  // View product modal
  const [viewingProduct, setViewingProduct] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFile(null);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p._id);
    setForm({
      name: p.name,
      productId: p.productId,
      category: p.category,
      price: p.price,
      oldPrice: p.oldPrice,
      discountLabel: p.discountLabel,
      imgUrl: p.imgUrl,
    });
    setModalOpen(true);
  };

  const handleDelete = async (p) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axios.delete(`${API}/api/admin/products/${p._id}`);
      setProducts(products.filter((x) => x._id !== p._id));
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("productId", form.productId);
      formData.append("category", form.category);
      formData.append("price", form.price);
      formData.append("oldPrice", form.oldPrice);

      let discountLabel = form.discountLabel;
      const oldPriceNum = Number(form.oldPrice);
      const priceNum = Number(form.price);
      if (!discountLabel && oldPriceNum && oldPriceNum > priceNum) {
        const percent = Math.round(
          ((oldPriceNum - priceNum) / oldPriceNum) * 100
        );
        discountLabel = `${percent}% Off`;
      }
      formData.append("discountLabel", discountLabel || "");

      if (file) formData.append("image", file);
      else formData.append("imgUrl", form.imgUrl || "");

      if (editing) {
        const res = await axios.put(
          `${API}/api/admin/products/${editing}`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        setProducts(products.map((p) => (p._id === res.data._id ? res.data : p)));
      } else {
        const res = await axios.post(`${API}/api/admin/products`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setProducts([res.data, ...products]);
      }

      setModalOpen(false);
      setForm(emptyForm);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      console.error(err);
      alert("Save failed: " + (err.response?.data?.message || err.message));
    }
  };

  // --------------------
  // 📊 Analytics Section
  // --------------------
  const totalProducts = products.length;
  const newThisMonth = products.filter((p) => {
    const created = new Date(p.createdAt);
    const now = new Date();
    return (
      created.getMonth() === now.getMonth() &&
      created.getFullYear() === now.getFullYear()
    );
  }).length;
  const discountedProducts = products.filter((p) => p.discountLabel).length;

  const categoryCounts = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
  const topCategory =
    Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";

  const categoryData = Object.keys(categoryCounts).map((c) => ({
    category: c,
    count: categoryCounts[c],
  }));

  const pieData = [
    { name: "Discounted", value: discountedProducts },
    { name: "Non-Discounted", value: totalProducts - discountedProducts },
  ];
  const COLORS = ["#0b67ff", "#ff6b6b"];

  const latestProducts = [...products]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  // 📥 Generate PDF Report

  // 📥 Generate PDF Report (fixed version)
  // 📥 Generate Products PDF Report (with styled tables)
  const generatePDF = () => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();

    // ===== Title =====
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Products Report & Analytics", pageWidth / 2, 20, { align: "center" });

    // ===== 1. Summary Table =====
    const summaryData = [
      ["Total Products", totalProducts],
      ["New This Month", newThisMonth],
      ["Top Category", topCategory],
      ["Discounted Products", discountedProducts],
    ];

    doc.setFontSize(14);
    doc.text("Summary", 14, 32);

    autoTable(doc, {
      startY: 36,
      head: [["Metric", "Value"]],
      body: summaryData,
      styles: { fontSize: 10, cellPadding: 3 }, // match Latest Products table
      headStyles: { fillColor: [11, 103, 255], textColor: 255, halign: "center" }, // same blue as latest table
      bodyStyles: { halign: "left" },
      theme: "striped", // match theme
    });

    // ===== 2. Latest Added Products Table =====
    let finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.text("Latest Added Products", 14, finalY);

    autoTable(doc, {
      startY: finalY + 5,
      head: [["Name", "Category", "Price (LKR)", "Added On"]],
      body: latestProducts.map((p) => [
        p.name,
        p.category,
        Number(p.price).toLocaleString(),
        new Date(p.createdAt).toLocaleDateString(),
      ]),
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [11, 103, 255], textColor: 255, halign: "center" },
      theme: "striped",
    });

    // ===== 3 & 4. Charts =====
    const barChartEl = document.querySelector(".chart-box:first-child");
    const pieChartEl = document.querySelector(".chart-box:last-child");

    if (barChartEl && pieChartEl) {
      Promise.all([
        html2canvas(barChartEl, { scale: 2 }),
        html2canvas(pieChartEl, { scale: 2 }),
      ]).then(([barCanvas, pieCanvas]) => {
        const chartWidth = pageWidth - 28;

        // Bar chart
        doc.addPage();
        doc.setFontSize(14);
        doc.text("Stock Levels", 14, 20);
        const barHeight = (barCanvas.height * chartWidth) / barCanvas.width;
        doc.addImage(barCanvas.toDataURL("image/png"), "PNG", 14, 28, chartWidth, barHeight);

        // Pie chart
        doc.setFontSize(14);
        doc.text("Products by Category", 14, barHeight + 40);
        const pieHeight = (pieCanvas.height * chartWidth) / pieCanvas.width;
        doc.addImage(
          pieCanvas.toDataURL("image/png"),
          "PNG",
          14,
          barHeight + 48,
          chartWidth,
          pieHeight
        );

        doc.save("products_report.pdf");
      });
    } else {
      doc.save("products_report.pdf");
    }
  };


  return (
    <AdminDashboard>
      <div className="admin-products-page">
        <h1>Products Management</h1>
        {/* ✅ Tabs */}
        <div className="tab-buttons">
          <button
            className={activeTab === "products" ? "tab-btn active" : "tab-btn"}
            onClick={() => setActiveTab("products")}
          >
            Products
          </button>
          <button
            className={activeTab === "analytics" ? "tab-btn active" : "tab-btn"}
            onClick={() => setActiveTab("analytics")}
          >
            Report & Analytics
          </button>
        </div>

        {activeTab === "products" && (
          <div className="admin-container">
            <div className="controls">
              <form onSubmit={handleSearch} className="search-form">
                <input
                  placeholder="Search by name or ID..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
                <button type="submit">Search</button>
              </form>
              <button className="add-btn" onClick={openAdd}>
                + Add Product
              </button>
            </div>

            <h2 className="table-heading">All Products</h2>
            <div className="table-wrap">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Product Image</th>
                    <th>Product Name</th>
                    <th>Product ID</th>
                    <th>Category</th>
                    <th>Price (LKR)</th>
                    <th>Old Price (LKR)</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 && (
                    <tr>
                      <td colSpan="7">No products yet.</td>
                    </tr>
                  )}
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        {p.imgUrl ? (
                          <img
                            src={
                              p.imgUrl.startsWith("http")
                                ? p.imgUrl
                                : `${API}${p.imgUrl}`
                            }
                            alt={p.name}
                            className="small-img"
                          />
                        ) : (
                          <div className="small-img placeholder">No image</div>
                        )}
                      </td>
                      <td>{p.name}</td>
                      <td>{p.productId}</td>
                      <td>{p.category}</td>
                      <td>{Number(p.price).toLocaleString()}</td>
                      <td>
                        {p.oldPrice ? Number(p.oldPrice).toLocaleString() : ""}
                      </td>
                      <td className="actions-cell">
                        <FaEye
                          className="icon-view"
                          title="View"
                          onClick={() => setViewingProduct(p)}
                        />
                        <FaEdit
                          className="icon-edit"
                          title="Edit"
                          onClick={() => openEdit(p)}
                        />
                        <FaTrash
                          className="icon-delete"
                          title="Delete"
                          onClick={() => handleDelete(p)}
                        />
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="analytics-container" id="products-report-section">
            {/* KPI Cards */}
            <div className="kpi-cards">
              <div className="card">
                <h4>Total Products</h4>
                <p>{totalProducts}</p>
              </div>
              <div className="card">
                <h4>New This Month</h4>
                <p>{newThisMonth}</p>
              </div>
              <div className="card">
                <h4>Top Category</h4>
                <p>{topCategory}</p>
              </div>
              <div className="card">
                <h4>Discounted Products</h4>
                <p>{discountedProducts}</p>
              </div>
            </div>

            {/* Charts */}
            <div className="charts">
              <div className="chart-box">
                <h4>Products by Category</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryData}>
                    <XAxis dataKey="category" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0b67ff" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-box">
                <h4>Discounted vs Non-Discounted</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="value"
                      label
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Latest Added Products */}
            <div className="latest-table">
              <h3>Latest Added Products</h3>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price (LKR)</th>
                    <th>Added On</th>
                  </tr>
                </thead>
                <tbody>
                  {latestProducts.length === 0 && (
                    <tr>
                      <td colSpan="4">No recent products</td>
                    </tr>
                  )}
                  {latestProducts.map((p) => (
                    <tr key={p._id}>
                      <td>{p.name}</td>
                      <td>{p.category}</td>
                      <td>{Number(p.price).toLocaleString()}</td>
                      <td>{new Date(p.createdAt).toLocaleDateString()}</td>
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

        {/* ===================== Add/Edit Modal ===================== */}
        {modalOpen && (
          <div className="modal-backdrop">
            <div className="modal">
              <h3>{editing ? "Edit Product" : "Add Product"}</h3>
              <form onSubmit={submitForm} className="product-form">
                <label>
                  Name
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label>
                  Product ID
                  <input
                    required
                    value={form.productId}
                    onChange={(e) =>
                      setForm({ ...form, productId: e.target.value })
                    }
                  />
                </label>
                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    <option value="bathware">Bathware</option>
                    <option value="tiles">Tiles</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </label>
                <label>
                  Price
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </label>
                <label>
                  Old Price
                  <input
                    type="number"
                    value={form.oldPrice}
                    onChange={(e) =>
                      setForm({ ...form, oldPrice: e.target.value })
                    }
                  />
                </label>
                <label>
                  Discount Label
                  <input
                    value={form.discountLabel}
                    onChange={(e) =>
                      setForm({ ...form, discountLabel: e.target.value })
                    }
                    placeholder="Auto-calculated if empty"
                  />
                </label>
                <label>
                  Image (upload)
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>
                <label>
                  OR Image URL
                  <input
                    value={form.imgUrl}
                    onChange={(e) =>
                      setForm({ ...form, imgUrl: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </label>

                <div className="modal-actions">
                  <button type="submit" className="btn save">
                    {editing ? "Save changes" : "Add Product"}
                  </button>
                  <button
                    type="button"
                    className="btn cancel"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ===================== View Modal ===================== */}
        {viewingProduct && (
          <div className="modal-backdrop">
            <div className="modal view-modal">
              <h3>Product Details</h3>
              <div className="view-content">
                <img
                  src={
                    viewingProduct.imgUrl.startsWith("http")
                      ? viewingProduct.imgUrl
                      : `${API}${viewingProduct.imgUrl}`
                  }
                  alt={viewingProduct.name}
                  className="view-img"
                />
                <p><strong>Name:</strong> {viewingProduct.name}</p>
                <p><strong>Product ID:</strong> {viewingProduct.productId}</p>
                <p><strong>Category:</strong> {viewingProduct.category}</p>
                <p><strong>Price:</strong> LKR {Number(viewingProduct.price).toLocaleString()}</p>
                {viewingProduct.oldPrice && (
                  <p><strong>Old Price:</strong> LKR {Number(viewingProduct.oldPrice).toLocaleString()}</p>
                )}
                {viewingProduct.discountLabel && (
                  <p><strong>Discount:</strong> {viewingProduct.discountLabel}</p>
                )}
              </div>
              <div className="modal-actions">
                <button className="btn cancel" onClick={() => setViewingProduct(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminDashboard>
  );
};

export default Products;

export const fetchProducts = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/admin/products");
    return res.data;
  } catch (err) {
    console.error(err);
    return [];
  }
};
