import React from "react"; 
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HeroSlider from "../components/Slider";
import ProductCarousel from "../components/ProductCarousel";
import "../styles/Home.css";

const Home = () => {
  return (
    <div>
      <Navbar />
      <HeroSlider />

      {/* Search Bar */}
      <div className="search-bar" style={{ padding: "30px", textAlign: "center" }}>
        <input
          type="text"
          placeholder="🔍 Search ..."
          style={{
            width: "50%",
            padding: "12px 20px",
            borderRadius: "30px",
            border: "1px solid #ccc",
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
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
          <div className="category-card large">
            <img src="https://d5v2hc9emfffo.cloudfront.net/images/categories/100210878/bathware-category.png" alt="Bathware" />
            <div className="overlay">
              <h3>BATHWARE</h3>
              <span>ALL COLLECTIONS | WASH BASINS | WATER CLOSETS | BIDETS</span>
            </div>
          </div>
          <div className="category-card small">
            <img src="https://d5v2hc9emfffo.cloudfront.net/images/categories/48258931/9kDTieLav0OCcvd12ApJbpSo4JlsjktDa7cnu34A.jpg" alt="Tiles" />
            <div className="overlay">
              <h3>TILES</h3>
              <span>FLOOR TILES | WALL TILES | GLASS MOSAICS</span>
            </div>
          </div>
          <div className="category-card small">
            <img src="https://rocell-prod.s3.ap-south-1.amazonaws.com/images/categories/100210878/bg-1.png" alt="Accessories" />
            <div className="overlay">
              <h3>ACCESSORIES</h3>
              <span>ALL ACCESSORIES | BATH & SHOWER | FAUCETS</span>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Home;
