import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Cart.css";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";



function Cart() {
  const navigate = useNavigate();

  const { cart, removeFromCart, increaseQty, decreaseQty } = useCart();

  const totalPrice = cart.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  return (
    <div className="App">
      <Navbar />

      {/* Cart Section */}
      <div className="cart-container">
        {/* Left side - Cart Items */}
        <div className="cart-items">
          <h2>Shopping Cart</h2>
          <p>({cart.length} Item{cart.length !== 1 && "s"})</p>

          {cart.length === 0 ? (
            <p></p>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="cart-item">
                {/* ❌ Remove Button */}
                <button
                  className="remove-btn"
                  onClick={() => removeFromCart(item.id)}
                >
                  <i class="fa-solid fa-circle-xmark"></i>
                </button>

                <img src={item.img} alt={item.name} className="item-img" />
                <div className="cart-item-details">
                  <h4>{item.name}</h4>
                  <p>{item.description || "Bathware"}</p>
                </div>
                <div className="cart-item-qty">
                  <button onClick={() => decreaseQty(item.id)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => increaseQty(item.id)}>+</button>
                </div>
                <div className="cart-item-price">
                  LKR. {(item.price * item.quantity).toLocaleString()}
                </div>
                <hr className="order-divider" />
              </div>
              
            ))
            
          )}
          
        </div>
        
        {/* Right side - Summary */}
        <div className="cart-summary">
          <h3>Summary</h3>

          {/* Loop through cart items */}
          {cart.map((item) => (
            <div key={item.id} className="summary-row">
              <span>{item.name}</span>
              <span>LKR.{(item.price * item.quantity).toLocaleString()}</span>
              
            </div>
          ))}

          <hr />

          {/* Subtotal */}
          <div className="summary-row total">
            <span className="subtotal">Sub Total</span>
            <span>LKR. {totalPrice.toLocaleString()}</span>
          </div>

          <button className="btn-continue" onClick={() => navigate("/Products")}>Continue shopping</button>
          <button className="btn-checkout"onClick={() => navigate("/checkout")}>Proceed to checkout</button>
        </div>
      </div>

     </div>
  );
}

export default Cart;
