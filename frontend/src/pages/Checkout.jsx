import React from "react";
import "../styles/checkout.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext"; // ✅ Import CartContext

// Progress Bar Component
function ProgressBar() {
  return (
    <div className="checkout-progress">
      <div className="step completed">
        <div className="circle">✓</div>
        Order
      </div>
      <div className="line completed"></div>
      <div className="step completed">
        <div className="circle">✓</div>
        Checkout
      </div>
      <div className="line"></div>
      <div className="step">
        <div className="circle"></div>
        Payment
      </div>
    </div>
  );
}

// Billing Form Component
function BillingForm() {
  return (
    <section className="billing-section">
      <h2>Checkout</h2>
      <p>
        SIGN IN for a faster checkout experience, or you can continue as a
        guest. You will be able to create an account during checkout.
      </p>

      <form className="billing-form">
        <h3>Billing Details</h3>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="firstName">First Name</label>
            <input type="text" id="firstName" name="firstName" />
          </div>
          <div className="form-group">
            <label htmlFor="lastName">Last Name</label>
            <input type="text" id="lastName" name="lastName" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input type="email" id="email" name="email" />
          </div>
          <div className="form-group">
            <label htmlFor="adresstype">Type of Address</label>
            <select>
              <option>Type of Address</option>
              <option>Home</option>
              <option>Office</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="address">Street Address</label>
            <input type="text" id="address" name="address" />
          </div>
          <div className="form-group">
            <label htmlFor="city">Town / City</label>
            <input type="text" id="city" name="city" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="mobile">Mobile</label>
            <input type="text" id="mobile" name="mobile" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="optional">Order Notes (Optional)</label>
            <textarea id="optional" name="optional"></textarea>
          </div>
        </div>
      </form>
    </section>
  );
}

// Dynamic Summary Box Component
function SummaryBox() {
  const { cart } = useCart(); // ✅ Access cart items
  const navigate = useNavigate();

  const totalPrice = cart.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="summary-box">
      <h3>Summary</h3>

      {cart.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          {cart.map((item) => (
            <div key={item.id} className="summary-item">
              <span>
                {item.name} x {item.quantity}
              </span>
              <span>LKR. {(item.price * item.quantity).toLocaleString()}</span>
            </div>
          ))}

          <div className="summary-item total">
            <span>Sub Total ({totalItems} item{totalItems !== 1 && "s"})</span>
            <span>LKR. {totalPrice.toLocaleString()}</span>
          </div>
        </>
      )}

      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          navigate("/cart");
        }}
      >
        Go to Shopping Cart
      </a>
    </div>
  );
}

// Payment Box Component
function PaymentBox() {
  const handlePlaceOrder = () => {
    alert("✅ Your order has been placed successfully!");
  };

  return (
    <div className="payment-box">
      <h3>Payment Details</h3>
      <p>
        <b>Bank:</b> Hatton National Bank <br />
        <b>Account Name:</b> Bathco International <br />
        <b>Account Number:</b> 0071256256987
      </p>
      <div className="upload-box">
        <span>📤 Upload payment slip</span>
      </div>
      <button className="place-order-btn" onClick={handlePlaceOrder}>
        Place Order
      </button>
    </div>
  );
}



// ✅ Correct way
export default function Checkout() {
  return (
    <div className="app">
      <Navbar />
      <ProgressBar />
      <div className="checkout-container">
        <BillingForm />
        <div className="summary-section">
          <SummaryBox />
          <PaymentBox />
        </div>
      </div>
      <Footer />
    </div>
  );
}
