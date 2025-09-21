const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    position: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    salary: { type: Number, required: true },
  },
  { timestamps: true } // ✅ adds createdAt & updatedAt
);

module.exports = mongoose.model("Employee", employeeSchema);
