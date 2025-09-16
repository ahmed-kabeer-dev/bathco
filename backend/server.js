const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes"); // import products routes
const messageRoutes = require("./routes/messageRoutes"); // ✅ NEW: import messages routes
const employeeRoutes = require("./routes/employeeRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads")); // serve uploaded images

// Auth routes
app.use("/api/auth", authRoutes);

// Admin routes
app.use("/api/admin/users", userRoutes);
app.use("/api/admin/products", productRoutes); // admin panel
app.use("/api/admin/messages", messageRoutes); // ✅ NEW: admin access to messages
app.use("/api/admin/employees", employeeRoutes);
app.use("/api/admin/suppliers", supplierRoutes); 
app.use("/api/orders", orderRoutes);


// Public routes for users
app.use("/api/products", productRoutes); // <-- IMPORTANT: public access
app.use("/api/messages", messageRoutes); // ✅ NEW: public users can submit contact messages

mongoose
  .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection failed:", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
