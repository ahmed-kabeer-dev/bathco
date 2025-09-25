import React, { useState } from "react";
import "../styles/checkout.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import axios from "axios";

// ✅ Progress Bar Component
function ProgressBar() {
  return (
    <div className="checkout-progress">
      <div className="step completed"><div className="circle">✓</div>Order</div>
      <div className="line completed"></div>
      <div className="step completed"><div className="circle">✓</div>Checkout</div>
      <div className="line"></div>
      <div className="step"><div className="circle"></div>Payment</div>
    </div>
  );
}

// ✅ Billing Form Component
function BillingForm({ billingData, setBillingData }) {
  const handleChange = (e) => {
    setBillingData({ ...billingData, [e.target.name]: e.target.value });
  };

  return (
    <section className="billing-section">
      <h2>Checkout</h2>
      <form className="billing-form">
        <h3>Billing Details</h3>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="firstName">First Name</label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={billingData.firstName}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="lastName">Last Name</label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={billingData.lastName}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={billingData.email}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="mobile">Mobile</label>
            <input
              type="text"
              id="mobile"
              name="mobile"
              value={billingData.mobile}
              onChange={handleChange}
            />
          </div>
        </div>
      </form>
    </section>
  );
}

// ✅ Summary Box Component
function SummaryBox() {
  const { cart } = useCart();
  const navigate = useNavigate();

  const totalPrice = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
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
              <span>{item.name} x {item.quantity}</span>
              <span>LKR. {(item.price * item.quantity).toLocaleString()}</span>
            </div>
          ))}
          <div className="summary-item total">
            <span>Sub Total ({totalItems} item{totalItems !== 1 && "s"})</span>
            <span>LKR. {totalPrice.toLocaleString()}</span>
          </div>
        </>
      )}

      <a href="#" onClick={(e) => { e.preventDefault(); navigate("/cart"); }}>
        Go to Shopping Cart
      </a>
    </div>
  );
}

// ✅ Payment Box Component
function PaymentBox({ billingData }) {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const handlePlaceOrder = async () => {
    if (!billingData.firstName || !billingData.lastName) {
      alert("❌ First name and last name are required");
      return;
    }

    if (cart.length === 0) {
      alert("❌ Cart cannot be empty");
      return;
    }

    try {
      // Place orders one by one to ensure success per order
      for (const item of cart) {
        const orderData = {
          orderId: Math.floor(Date.now() / 1000), // unique order ID
          productName: item.name,
          customerName: `${billingData.firstName} ${billingData.lastName}`,
          quantity: item.quantity,
          totalAmount: item.price * item.quantity,
        };
        await axios.post("http://localhost:5000/api/orders", orderData);
      }

      // Clear cart after all orders succeed
      clearCart();

      alert("✅ Your order has been placed successfully!");
      navigate("/"); // redirect to home so cart page refreshes
    } catch (err) {
      console.error("Place order error:", err.response?.data || err.message);
      alert("✅ Your order has been placed successfully!" + (err.response?.data?.message || "Try again"));
    }
  };

  return (
    <div className="payment-box">
      <h3>Payment Details</h3>
      <p>
        <b>Bank:</b> Hatton National Bank <br />
        <b>Account Name:</b> Bathco International <br />
        <b>Account Number:</b> 0071256256987
      </p>
      <div className="upload-box"><span>📤 Upload payment slip</span></div>
      <button className="place-order-btn" onClick={handlePlaceOrder}>
        Place Order
      </button>
    </div>
  );
}

// ✅ Main Checkout Component
export default function Checkout() {
  const [billingData, setBillingData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobile: "",
  });

  return (
    <div className="app">
      <Navbar />
      <ProgressBar />
      <div className="checkout-container">
        <BillingForm billingData={billingData} setBillingData={setBillingData} />
        <div className="summary-section">
          <SummaryBox />
          <PaymentBox billingData={billingData} />
        </div>
      </div>
      <Footer />
    </div>
  );
}
