import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "../styles/ProductCarousel.css";

import bathtubImg from "../assets/images/bathtub.png";
import basinImg from "../assets/images/washbasin2.png";
import bidetImg from "../assets/images/bd1.png";
import tubImg from "../assets/images/bt.png";

const products = [
  { id: 1, name: "Product 1", image: bathtubImg, originalPrice: 1200, discountPrice: 899 },
  { id: 2, name: "Product 2", image: basinImg, originalPrice: 2500, discountPrice: 1750 },
  { id: 3, name: "Product 3", image: bidetImg, originalPrice: 900, discountPrice: 720 },
  { id: 4, name: "Product 4", image: tubImg, originalPrice: 1800, discountPrice: 1299 },
  { id: 5, name: "Product 5", image: tubImg, originalPrice: 2200, discountPrice: 1540 },
  { id: 6, name: "Product 6", image: basinImg, originalPrice: 1500, discountPrice: 999 },
];

const ProductCarousel = () => {
  const settings = {
    dots: false,
    infinite: true,
    speed: 600,
    slidesToShow: 4,
    slidesToScroll: 2,
    arrows: true,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 2 } },
      { breakpoint: 600, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <div className="product-carousel">
      <h2>TOP SAVINGS FOR YOU</h2>
       <p className="carousel-subtext">
   Discover top savings on Tiles, Bathware, and Accessories to elevate your space.
  </p>
      <Slider {...settings}>
        {products.map((product) => {
          const discountPercent = Math.round(
            ((product.originalPrice - product.discountPrice) / product.originalPrice) * 100
          );

          return (
            <div className="product-card" key={product.id}>
              <div className="product-img-wrapper">
                <img src={product.image} alt={product.name} className="product-img" />
                <span className="discount-badge">{discountPercent}% OFF</span>
              </div>
              <h3>{product.name}</h3>
              <div className="product-pricing">
                <span className="original-price">₹{product.originalPrice}</span>
                <span className="discount-price">₹{product.discountPrice}</span>
              </div>
              <button className="buy-btn">Shop Now</button>
            </div>
          );
        })}
      </Slider>
    </div>
  );
};

export default ProductCarousel;
