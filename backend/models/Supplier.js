const mongoose = require("mongoose");

const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    itemSupplied: { type: String, required: true },
    date: { type: Date, required: true },
    payment: { type: String, enum: ["Pending", "Paid"], required: true },
    totalAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Supplier", supplierSchema);