// src/pages/Home.jsx
import React from "react"; 
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HeroSlider from "../components/Slider";
import ProductCarousel from "../components/ProductCarousel";
import "../styles/Home.css";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div>
      <Navbar />
      <HeroSlider />

      {/* Enhanced Search Bar */}
      <div className="search-bar" style={{ padding: "30px", textAlign: "center" }}>
        <input
          type="text"
          placeholder="🔍 Search for products..."
          style={{
            width: "50%",
            padding: "14px 22px",
            borderRadius: "30px",
            border: "1px solid #ccc",
            boxShadow: "0 6px 15px rgba(0,0,0,0.1)",
            fontSize: "16px",
          }}
        />
      </div>

      {/* Product Carousel */}
      <ProductCarousel />

      {/* Shop by Category Section */}
      <section className="shop-category">
        <h2>SHOP BY CATEGORY</h2>
        <p>
          A selection of carefully curated masterpieces of Tiles, Bathware and Accessories await you. 
          Choose your category to begin.
        </p>
        <div className="category-grid">
          <div
            className="category-card large"
            onClick={() => navigate("/BathwareCollections")}
          >
            <img src="https://d5v2hc9emfffo.cloudfront.net/images/categories/100210878/bathware-category.png" alt="Bathware" />
            <div className="overlay">
              <h3>BATHWARE</h3>
              <span>ALL COLLECTIONS | WASH BASINS | WATER CLOSETS | BIDETS</span>
            </div>
          </div>
          <div
            className="category-card small"
            onClick={() => navigate("/TileCollections")}
          >
            <img src="https://d5v2hc9emfffo.cloudfront.net/images/categories/48258931/9kDTieLav0OCcvd12ApJbpSo4JlsjktDa7cnu34A.jpg" alt="Tiles" />
            <div className="overlay">
              <h3>TILES</h3>
              <span>FLOOR TILES | WALL TILES | GLASS MOSAICS</span>
            </div>
          </div>
          <div
            className="category-card small"
            onClick={() => navigate("/AccesoriesCollections")}
          >
            <img src="https://rocell-prod.s3.ap-south-1.amazonaws.com/images/categories/100210878/bg-1.png" alt="Accessories" />
            <div className="overlay">
              <h3>ACCESSORIES</h3>
              <span>ALL ACCESSORIES | BATH & SHOWER | FAUCETS</span>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choosing Us Section */}
      <section className="why-choose-us">
        <h2>Why Choosing Us</h2>
        <div className="why-cards">
          <div className="why-card">
            <h3>Premium Quality Products</h3>
            <p>The advantage of hiring a workspace with us is that gives you comfortable service and all-around facilities.</p>
          </div>
          <div className="why-card">
            <h3>Affordable Luxury</h3>
            <p>Enjoy beautifully crafted products at prices that suit your budget—luxury living made accessible.</p>
          </div>
          <div className="why-card">
            <h3>Wide Variety</h3>
            <p>From classic to modern designs, our extensive collection lets you find the perfect match for your taste and needs.</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
