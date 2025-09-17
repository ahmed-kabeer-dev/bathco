import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext"; // ✅ import
import "../styles/ProductDetail.css";

const ProductDetail = () => {
  const { state: product } = useLocation();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

  if (!product) {
    return <p>Product not found.</p>;
  }

  const productImage =
    product.imgUrl?.startsWith("http") ? product.imgUrl : `${API}${product.imgUrl}`;

  const handleAddToCart = () => {
    addToCart({
      id: product.id || new Date().getTime(), // ensure unique id
      name: product.name,
      img: productImage,
      price: product.price,
      oldPrice: product.oldPrice,
      discount: product.discount,
      description: product.description,
    });
    navigate("/cart"); // ✅ go to Cart page after adding
  };

  return (
    <div className="product-detail-page">
      <Navbar />
      <div className="product-detail-container">
        <div className="product-image">
          <img src={productImage} alt={product.name} />
        </div>
        <div className="product-info">
          {product.discount && <span className="discount-badge">{product.discount}</span>}
          <h2>{product.name}</h2>
          <p className="description">
            {product.description ||
              "Vitreous China, floor standing, close coupled, back to wall, Water Closet (toilet) suite with a wash down 4.5/3 L dual flushing system. Features a horizontal outlet and a cistern with water inlet from the bottom."}
          </p>
          {product.oldPrice && (
            <p className="old-price">LKR. {Number(product.oldPrice).toLocaleString()}</p>
          )}
          {product.price && (
            <p className="new-price">LKR. {Number(product.price).toLocaleString()}</p>
          )}
          <p className="product-code">
            <strong>Product Code:</strong> {product.code || "RB.AZA.03G119.01.10 / RB.AZA.04G104.01.07 / RB.TAZ.0PA661.DU.01"}
          </p>

          <div className="quantity-cart">
            <button>-</button>
            <span>1</span>
            <button>+</button>
          </div>

          <button className="add-to-cart" onClick={handleAddToCart}>
            🛒 Add to Cart
          </button>
          <div className="share">🔗 Share</div>
          <p className="assistance">For Shopping Assistance Call +94 766 223 344</p>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
