const express = require("express");
const router = express.Router();
const Supplier = require("../models/Supplier");

// GET all suppliers
router.get("/", async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ createdAt: -1 });
    res.json(suppliers);
  } catch (err) {
    console.error("Error fetching suppliers:", err.message);
    res.status(500).json({ message: "Failed to fetch suppliers", error: err.message });
  }
});

// POST add new supplier
router.post("/", async (req, res) => {
  try {
    const { name, itemSupplied, date, payment, totalAmount } = req.body;

    if (!name || !itemSupplied || !date || !payment || totalAmount == null) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newSupplier = new Supplier({
      name: name.trim(),
      itemSupplied: itemSupplied.trim(),
      date,
      payment,
      totalAmount: Number(totalAmount),
    });

    const savedSupplier = await newSupplier.save();
    res.status(201).json(savedSupplier);
  } catch (err) {
    console.error("Error adding supplier:", err.message);
    res.status(500).json({ message: "Failed to add supplier", error: err.message });
  }
});

// PUT update supplier
router.put("/:id", async (req, res) => {
  try {
    const { name, itemSupplied, date, payment, totalAmount } = req.body;

    if (!name || !itemSupplied || !date || !payment || totalAmount == null) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const updatedSupplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        itemSupplied: itemSupplied.trim(),
        date,
        payment,
        totalAmount: Number(totalAmount),
      },
      { new: true, runValidators: true }
    );

    if (!updatedSupplier) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    res.json(updatedSupplier);
  } catch (err) {
    console.error("Error updating supplier:", err.message);
    res.status(500).json({ message: "Failed to update supplier", error: err.message });
  }
});

// DELETE supplier
router.delete("/:id", async (req, res) => {
  try {
    const deletedSupplier = await Supplier.findByIdAndDelete(req.params.id);
    if (!deletedSupplier) return res.status(404).json({ message: "Supplier not found" });

    res.json({ message: "Supplier deleted successfully" });
  } catch (err) {
    console.error("Error deleting supplier:", err.message);
    res.status(500).json({ message: "Failed to delete supplier", error: err.message });
  }
});

module.exports = router;