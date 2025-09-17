// frontend/src/pages/admin/Products.jsx
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import "../../styles/admin/Products.css";
import AdminDashboard from "./AdminDashboard";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const emptyForm = {
  name: "",
  productId: "",
  category: "bathware",
  price: "",
  oldPrice: "",
  discountLabel: "",
  imgUrl: "", // optional external url
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // product id if editing
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const fileRef = useRef();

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

  // ✅ Delete product (fixed endpoint)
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

  // ✅ Add or Update product (fixed endpoint)
  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("productId", form.productId);
      formData.append("category", form.category);
      formData.append("price", form.price);
      formData.append("oldPrice", form.oldPrice);
      formData.append("discountLabel", form.discountLabel);
      if (file) formData.append("image", file);
      else formData.append("imgUrl", form.imgUrl || "");

      if (editing) {
        const res = await axios.put(
          `${API}/api/admin/products/${editing}`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        setProducts(
          products.map((p) => (p._id === res.data._id ? res.data : p))
        );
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

  return (
    <AdminDashboard>
      <div className="admin-products-page">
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
                    <td>{Number(p.oldPrice || 0).toLocaleString()}</td>
                    <td>
                      <button
                        onClick={() => openEdit(p)}
                        className="btn edit"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        className="btn del"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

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
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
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
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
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
                  Discount Label (e.g. "20% Off")
                  <input
                    value={form.discountLabel}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        discountLabel: e.target.value,
                      })
                    }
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
      </div>
    </AdminDashboard>
  );
};

export default Products;
