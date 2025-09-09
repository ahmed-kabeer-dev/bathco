import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/AboutUs.css";
import pic1 from "../assets/images/pic1.png";
import pic2 from "../assets/images/pic2.png";
import pic3 from "../assets/images/pic3.png";
import pic4 from "../assets/images/pic4.png";
import pic5 from "../assets/images/pic5.png";
import pic6 from "../assets/images/pic6.jpg";
import pic7 from "../assets/images/pic7.jpg";

function AboutUs() {
  const navigate = useNavigate();

  const handleProfileClick = () => {
    navigate("/profile");
  };

  const handleCartClick = () => {
    navigate("/cart");
  };

  return (
    <div className="App">
      <Navbar />
      

      {/* Banner Section */}
      <header className="banner">
        <h1 className="text">ABOUT US</h1>
      </header>

      {/* Vision Section */}
      <section className="section vision">
        <div className="section-left">
          <h2>OUR VISION</h2>
          <p>
            To be No.1 in the contemporary lifestyle and living space,
            by inspiring endless design possibilities, through aesthetic
            insight and technological precision.
          </p>
        </div>
        <div className="section-right">
          <img src={pic2} alt="Vision" />
        </div>
      </section>

      {/* Mission Section */}
      <section className="section mission">
        <div className="section-left">
          <img src={pic3} alt="Mission" />
        </div>
        <div className="section-right">
          <h2>OUR MISSION</h2>
          <p>
            To create tiles, bathware, and accessories that are outstanding in
            quality, functionality, and aesthetic value through design,
            innovation, and world-class technology.
          </p>
        </div>
      </section>

      {/* Elegance Section */}
      <section className="section elegance">
        <div className="section-left">
          <h2>COMBINING ELEGANCE AND ARTISTRY TO PERFECTION</h2>
          <p>
            Bathco is a brand that defines timeless beauty, elegance and
            functionality, through a range of inspiring products and concepts.
            Distinct in their sophistication and state-of-the-art design, we
            create lifestyles that are modern, functional and aesthetically
            attractive.
          </p>
        </div>
        <div className="section-right">
          <img src={pic4} alt="Elegance" />
        </div>
      </section>

      {/* New Section 1 */}
      <section className="section democracy">
         <div className="section-left">
          <img src={pic5} alt="Design Democracy" />
        </div>
        <div className="section-right">
          <h2>OPEN YOUR EYES TO DESIGN DEMOCRACY</h2>
          <p>
            Bathco has evolved into a true fashion icon with its effortless ability 
            to influence lifestyle. Today the brand has proved to be the quintessential 
            interior market revolutionary, manufacturing aesthetic masterpieces 
            that are a perfect balance between precision technology and design, 
            where you are the maestros in the field of design.
          </p>
        </div>
       
      </section>

      {/* New Section 2 */}
      <section className="section artistry">
       
        <div className="section-left">
          <h2>TECHNOLOGY MEETS ARTISTRY</h2>
          <p>
            At our state-of-the-art manufacturing facilities, we continuously strive to 
            blend technology that resonates with a promise called the ‘Timeless’ 
            concept. This process governs the consistency of unique design 
            masterpieces, making every single Bathco product a kaleidoscope of 
            design, ideas, finishes and colors.
          </p>
        </div>
         <div className="section-right">
          <img src={pic6} alt="Technology Artistry" />
        </div>
      </section>

      {/* New Section 3 */}
      <section className="section nature">
        <div className="section-right">
          <img src={pic7} alt="Nature" />
        </div>
        <div className="section-left">
          <h2>NATURE – THE ULTIMATE MUSE</h2>
          <p>
            Nothing is as pure as Mother Nature. From her infinite forms to diverse 
            textures and silhouettes, nature inspires the many facets of Bathco. 
            Bathco products bring forward the eternal balance of form, function and 
            aesthetics, giving you refreshing experiences in your lifestyle spaces.
          </p>
        </div>
        
      </section>

     
    </div>
  );
}

export default AboutUs;
