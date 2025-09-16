import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import AboutUs from "./pages/AboutUs.jsx";
import Products from "./pages/Products.jsx";
import Cart from "./pages/Cart.jsx";
import BathwareCollections from "./pages/BathwareCollections";
import TileCollections from "./pages/TileCollections";
import AccesoriesCollections from "./pages/AccesoriesCollections";
import ProductDetail from "./pages/ProductDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile.jsx";
import Contact from "./pages/Contact.jsx";
import Checkout from "./pages/Checkout.jsx";
import { CartProvider } from "./context/CartContext";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Users from "./pages/admin/Users";
import AdminProduct from "./pages/admin/Products";
import Messages from "./pages/admin/Messages";
import Suppliers from "./pages/admin/Supplier";
import Employee from "./pages/admin/Employee";
import Orders from "./pages/admin/Orders";
import "@fortawesome/fontawesome-free/css/all.min.css";

// ✅ Protected Route wrapper
const PrivateRoute = ({ children }) => {
  const user = localStorage.getItem("user"); // check if user logged in
  return user ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <CartProvider> 
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/aboutus" element={<AboutUs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ✅ Protected Profile Route */}
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          }
        />

        <Route path="/products" element={<Products />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/BathwareCollections" element={<BathwareCollections />} />
         <Route path="/TileCollections" element={<TileCollections />} />
          <Route path="/AccesoriesCollections" element={<AccesoriesCollections />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/contact" element={<Contact />} />
        {/* Admin route */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<Users />} />
         <Route path="/admin/adminproduct" element={<AdminProduct />} />
          <Route path="/admin/messages" element={<Messages />} />
          <Route path="/admin/suppliers" element={<Suppliers />} />
          <Route path="/admin/employee" element={<Employee />} />
          <Route path="/admin/orders" element={<Orders />} />
      </Routes>
    </Router>
    </CartProvider>
  );
}

export default App;
