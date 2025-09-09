import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/Contact.css";

const Contact = () => {
  return (
    <div>
      <Navbar />
      <div className="contact-container">
        {/* Left Side */}
        <div className="contact-info">
          <h2>HELP & CONTACT US</h2>
          <p>
            If you have any questions or require support. Please fill out the form or
            contact us using the details below. Our team will respond promptly
          </p>
          <p>79, Avissawella Road, Wellampitiya.</p>
          <p>📞 +94 76 677 3344</p>

          <div className="social-section">
            <p>Join Our Social Media</p>
            <div className="social-icons">
              <a href="#"><i className="fab fa-facebook"></i></a>
              <a href="#"><i className="fab fa-instagram"></i></a>
              <a href="#"><i className="fab fa-x-twitter"></i></a>
              <a href="#"><i className="fab fa-whatsapp"></i></a>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="contact-form">
          <form>
            <label>FULL NAME</label>
            <input type="text" placeholder="Enter your full name" />

            <label>EMAIL</label>
            <input type="email" placeholder="Enter your email" />

            <label>MESSAGE</label>
            <textarea placeholder="Enter your message"></textarea>

            <button type="submit">Submit</button>
          </form>
        </div>
      </div>

    <Footer />
      
    </div>
  );
};

export default Contact;
