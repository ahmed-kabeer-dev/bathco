const express = require("express"); 
const router = express.Router(); 
const Order = require("../models/Order"); 

// GET all orders 
router.get("/", async (req, res) => { 
  try { 
    const orders = await Order.find().sort({ createdAt: -1 }); // latest first 
    res.json(orders); 
  } catch (err) { 
    res.status(500).json({ message: "Failed to fetch orders", error: err.message }); 
  } 
}); 

// POST new order 
router.post("/", async (req, res) => { 
  const { orderId, productName, customerName, totalAmount, quantity } = req.body; 

  if (!orderId || !productName || !customerName || !totalAmount || !quantity) { 
    return res.status(400).json({ message: "All fields are required" }); 
  } 

  try { 
    const existingOrder = await Order.findOne({ orderId }); 
    if (existingOrder) { 
      return res.status(400).json({ message: "Order ID already exists" }); 
    } 

    const newOrder = new Order({ 
      orderId, 
      productName, 
      customerName, 
      totalAmount, 
      quantity, // ✅ save new field 
      status: "Pending", 
    }); 

    const savedOrder = await newOrder.save(); 
    res.status(201).json(savedOrder); 
  } catch (err) { 
    res.status(500).json({ message: "Failed to add order", error: err.message }); 
  } 
}); 

// PUT update order (status or any field) 
router.put("/:id", async (req, res) => { 
  try { 
    const updatedOrder = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true }); 
    if (!updatedOrder) return res.status(404).json({ message: "Order not found" }); 

    res.json(updatedOrder); 
  } catch (err) { 
    res.status(500).json({ message: "Failed to update order", error: err.message }); 
  } 
}); 

// DELETE order 
router.delete("/:id", async (req, res) => { 
  try { 
    const deleted = await Order.findByIdAndDelete(req.params.id); 
    if (!deleted) return res.status(404).json({ message: "Order not found" }); 

    res.json({ message: "Order deleted successfully" }); 
  } catch (err) { 
    res.status(500).json({ message: "Failed to delete order", error: err.message }); 
  } 
}); 

module.exports = router;
