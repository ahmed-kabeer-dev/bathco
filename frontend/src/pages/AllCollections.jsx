import React from "react"; 
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/AllCollections.css";

// ✅ Import product images
import bathtubImg from "../assets/images/bathtub.png";
import basinImg from "../assets/images/washbasin2.png";
import bidetImg from "../assets/images/bd1.png";
import tubImg from "../assets/images/bt.png";

const products = [
  {
    id: 1,
    name: "Azza Water Closet",
    oldPrice: 132161.0,
    price: 105728.8,
    discount: "20% Off",
    img: bathtubImg,
  },
  {
    id: 2,
    name: "Azza 100 Wash Basin",
    oldPrice: 62387.0,
    price: 49909.6,
    discount: "20% Off",
    img: basinImg,
  },
  {
    id: 3,
    name: "Azza Wash Basin",
    oldPrice: 51920.0,
    price: 41536.0,
    discount: "20% Off",
    img: bidetImg,
  },
  {
    id: 4,
    name: "Azza Double-Bowl Wash Basin",
    oldPrice: 164174.0,
    price: 131339.2,
    discount: "20% Off",
    img: tubImg,
  },
];

const AllCollections = () => {
  const navigate = useNavigate();

  const handleProductClick = (product) => {
    navigate(`/product/${product.id}`, { state: product });
  };

  return (
    <div className="all-collections-page">
      <Navbar />
      <div className="collections-container">
        <h2>All Collections</h2>
        <div className="product-grid">
          {products.map((product) => (
            <div
              key={product.id}
              className="product-card"
              onClick={() => handleProductClick(product)}
              style={{ cursor: "pointer" }}
            >
              <span className="discount-badge">{product.discount}</span>
              <img src={product.img} alt={product.name} />
              <h4>{product.name}</h4>
              <p className="old-price">LKR. {product.oldPrice.toLocaleString()}</p>
              <p className="new-price">LKR. {product.price.toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AllCollections;
