import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCarouselNew from "../components/ProductCarouselNew";
import tilesImg from "../assets/images/tiles.png";
import bathwaresImg from "../assets/images/bathwares.png";
import accessoriesImg from "../assets/images/accessories.png";
import heroBg from "../assets/images/Collection-1920x700-1.webp";
import "../styles/Products.css";

const Products = () => {
  const navigate = useNavigate();

  return (
    <div className="products-page">
      <Navbar />

      {/* Hero Section */}
      <div
        className="hero-section"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        <div className="hero-text">
          <h1>Discover Our Premium Collections</h1>
          <p>Luxury. Quality. Elegance.</p>
        </div>
      </div>

      {/* Collections Section */}
      <div className="collections">
        <h3>Our Collections</h3>
        <div className="collection-cards">
          <div className="collection-card">
            <img src={tilesImg} alt="Tiles" />
            <button onClick={() => navigate("/TileCollections")}>Explore</button>
          </div>
          <div className="collection-card">
            <img src={bathwaresImg} alt="Bathware" />
            <button onClick={() => navigate("/BathwareCollections")}>Explore</button>
          </div>
          <div className="collection-card">
            <img src={accessoriesImg} alt="Accessories" />
            <button onClick={() => navigate("/AccesoriesCollections")}>Explore</button>
          </div>
        </div>
      </div>
      <ProductCarouselNew />
      
    </div>
    
  );
  
};

export default Products;
