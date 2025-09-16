import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "../styles/ProductCarouselNew.css";

import bathtubImg from "../assets/images/bathtub.png";
import basinImg from "../assets/images/washbasin2.png";
import bidetImg from "../assets/images/bd1.png";
import tubImg from "../assets/images/bt.png";
import shower from "../assets/images/shower.png";


const products = [
  { id: 1, name: "Massage BathTub", image: bathtubImg, price: 40000 },
  { id: 2, name: "Etherno Wash Basin", image: basinImg,price: 27300 },
  { id: 3, name: "Avesha Bidet", image: bidetImg, price: 20600 },
  { id: 4, name: "Riviera BathTub", image: tubImg, price: 45200 },
  { id: 5, name: "Infine Water Heater", image: shower, price: 15300 },
  { id: 6, name: "Etherno Wash Basin", image: basinImg,price: 10500 },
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
      <h2>New Arrivals</h2>
      <p className="carousel-subtext">
        Discover top products in Tiles, Bathware, and Accessories to elevate your space.
      </p>
      <Slider {...settings}>
        {products.map((product) => (
          <div className="product-card" key={product.id}>
            <div className="product-img-wrapper">
              <img src={product.image} alt={product.name} className="product-img" />
              <span className="new-badge">NEW</span>
            </div>
            <h3>{product.name}</h3>
            <div className="product-pricing">
              <span className="price">Rs.{product.price}</span>
            </div>
            <button className="buy-btn">Shop Now</button>
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default ProductCarousel;
