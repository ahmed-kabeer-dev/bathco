import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "../styles/ProductCarousel.css";

import bathtubImg from "../assets/images/bathtub.png";
import basinImg from "../assets/images/washbasin2.png";
import bidetImg from "../assets/images/bd1.png";
import tubImg from "../assets/images/bt.png";
import shower from "../assets/images/shower.png";

const products = [
  { id: 1, name: "Massage BathTub", image: bathtubImg, originalPrice: 50000, discountPrice: 40000 },
  { id: 2, name: "Etherno Wash Basin", image: basinImg, originalPrice: 35500, discountPrice: 27300 },
  { id: 3, name: "Avesha Bidet", image: bidetImg, originalPrice: 25000, discountPrice: 20600 },
  { id: 4, name: "Riviera BathTub", image: tubImg, originalPrice: 65000, discountPrice: 45200 },
  { id: 5, name: "Infine Water Heater", image: shower, originalPrice: 28000, discountPrice: 15300 },
  { id: 6, name: "Etherno Wash Basin", image: basinImg, originalPrice: 12000, discountPrice: 10500 },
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
                <span className="original-price">Rs.{product.originalPrice}</span>
                <span className="discount-price">Rs.{product.discountPrice}</span>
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
