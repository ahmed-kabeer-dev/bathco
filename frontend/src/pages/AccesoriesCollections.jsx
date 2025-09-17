// frontend/src/pages/AccessoriesCollections.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/AllCollections.css";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const AccessoriesCollections = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch(`${API}/api/products?category=accessories`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error(err));
  }, []);

  const handleProductClick = (product) => {
    navigate(`/product/${product._id}`, { state: product });
  };

  return (
    <div className="all-collections-page">
      <Navbar />
      <div className="collections-container">
        <h2>Accessories Collections</h2>
        <div className="product-grid">
          {products.map((product) => (
            <div
              key={product._id}
              className="product-card"
              onClick={() => handleProductClick(product)}
              style={{ cursor: "pointer" }}
            >
              {product.discountLabel && (
                <span className="discount-badge">{product.discountLabel}</span>
              )}
              <img
                src={
                  product.imgUrl?.startsWith("http")
                    ? product.imgUrl
                    : `${API}${product.imgUrl}`
                }
                alt={product.name}
              />
              <h4>{product.name}</h4>
              <p className="old-price">
                LKR. {Number(product.oldPrice || 0).toLocaleString()}
              </p>
              <p className="new-price">
                LKR. {Number(product.price || 0).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AccessoriesCollections;
