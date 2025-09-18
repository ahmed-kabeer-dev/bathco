const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const Product = require("../models/Product");

// ===== Multer setup for image uploads =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // save images inside /backend/uploads
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ====== GET all products (admin + public) ======
router.get("/", async (req, res) => {
  try {
    const { q, category } = req.query; // support search and category filter
    let query = {};

    if (q) {
      query.$or = [
        { name: { $regex: q, $options: "i" } },
        { productId: { $regex: q, $options: "i" } },
      ];
    }

    if (category) {
      query.category = category; // filter by category for collections
    }

    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error("❌ Fetch products failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ====== POST create product ======
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { name, productId, category, price, oldPrice, discountLabel, imgUrl } = req.body;

    const newProduct = new Product({
      name,
      productId,
      category,
      price,
      oldPrice,
      discountLabel,
      imgUrl: imgUrl || (req.file ? `/uploads/${req.file.filename}` : ""),
    });

    const saved = await newProduct.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("❌ Create product failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ====== PUT update product ======
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const { name, productId, category, price, oldPrice, discountLabel, imgUrl } = req.body;

    const updateData = {
      name,
      productId,
      category,
      price,
      oldPrice,
      discountLabel,
    };

    if (req.file) updateData.imgUrl = `/uploads/${req.file.filename}`;
    else if (imgUrl) updateData.imgUrl = imgUrl;

    const updated = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!updated) return res.status(404).json({ message: "Product not found" });

    res.json(updated);
  } catch (err) {
    console.error("❌ Update product failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ====== DELETE product ======
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Product not found" });

    res.json({ message: "✅ Product deleted", id: req.params.id });
  } catch (err) {
    console.error("❌ Delete product failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
