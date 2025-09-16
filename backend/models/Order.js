const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    orderId: { type: Number, required: true, unique: true },
    productName: { type: String, required: true },
    customerName: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    quantity: { type: Number, required: true },
    status: { type: String, default: "Pending" },
  },
  { timestamps: true } // Adds createdAt automatically
);

module.exports = mongoose.model("Order", OrderSchema);

