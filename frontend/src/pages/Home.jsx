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
      {/* Why Choosing Us Section */}
<section className="why-choose-us">
  <h2>Why Choose Us</h2>
  <div className="why-cards">
    <div className="why-card">
      <img
        src="https://i.pinimg.com/736x/28/8e/1f/288e1f3d0b25fd0f88366bc68c35235a.jpg"
        alt="Premium Quality"
      />
      <div className="why-content">
        <h3>Premium Quality Products</h3>
        <p>
          The advantage of choosing us is our commitment to superior craftsmanship,
          exceptional service, and long-lasting quality in every product we deliver.
        </p>
      </div>
    </div>

    <div className="why-card">
      <img
        src="https://i.pinimg.com/736x/76/62/8e/76628e175dabbe7a3668e8af753c2266.jpg"
        alt="Affordable Luxury"
      />
      <div className="why-content">
        <h3>Affordable Luxury</h3>
        <p>
          Enjoy beautifully crafted designs at prices that suit your budget —
          where luxury meets accessibility for every home and lifestyle.
        </p>
      </div>
    </div>

    <div className="why-card">
      <img
        src="https://i.pinimg.com/1200x/b6/6f/e0/b66fe0b2037764e4298c713434d18a48.jpg"
        alt="Wide Variety"
      />
      <div className="why-content">
        <h3>Wide Variety</h3>
        <p>
          From timeless classics to modern minimalism, our vast selection helps you
          find the perfect match for your personality and needs.
        </p>
      </div>
    </div>
  </div>
</section>


      <Footer />
    </div>
  );
};

export default Home;
