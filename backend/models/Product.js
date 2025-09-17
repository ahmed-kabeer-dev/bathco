// backend/models/Product.js
const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    productId: {
      type: String,
      required: true,
      unique: true, // prevent duplicates
      trim: true,
    },
    category: {
      type: String,
      enum: ["bathware", "tiles", "accessories"],
      default: "bathware",
    },
    price: {
      type: Number,
      required: true,
    },
    oldPrice: {
      type: Number,
      default: 0,
    },
    discountLabel: {
      type: String,
      default: "",
      trim: true,
    },
    imgUrl: {
      type: String, // can store external URL or uploaded file path
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", ProductSchema);
