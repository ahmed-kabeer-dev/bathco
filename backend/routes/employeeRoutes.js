// routes/employeeRoutes.js
const express = require("express");
const router = express.Router();
const Employee = require("../models/Employee");

// ✅ GET all employees
router.get("/", async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 }); // latest first
    res.json(employees);
  } catch (err) {
    console.error("❌ Error fetching employees:", err.message);
    res.status(500).json({ message: "Failed to fetch employees", error: err.message });
  }
});

// ✅ POST add new employee
router.post("/", async (req, res) => {
  try {
    console.log("📩 Incoming employee data:", req.body); // Debugging

    const { name, position, email, phone, salary } = req.body;

    // Validate required fields
    if (!name || !position || !email || !phone || salary == null) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if email already exists
    const existingEmployee = await Employee.findOne({ email });
    if (existingEmployee) {
      return res.status(400).json({ message: "Employee with this email already exists" });
    }

    // Create new employee
    const newEmployee = new Employee({
      name: name.trim(),
      position: position.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      salary: Number(salary),
    });

    const savedEmployee = await newEmployee.save();
    console.log("✅ Employee saved:", savedEmployee);

    res.status(201).json(savedEmployee);
  } catch (err) {
    console.error("❌ Error adding employee:", err.message);
    res.status(500).json({ message: "Failed to add employee", error: err.message });
  }
});

// ✅ PUT update employee
router.put("/:id", async (req, res) => {
  try {
    console.log("✏ Update request:", req.params.id, req.body);

    const { name, position, email, phone, salary } = req.body;

    // Validate required fields
    if (!name || !position || !email || !phone || salary == null) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if email is being updated to one that already exists
    const existingEmployee = await Employee.findOne({ email: email.trim().toLowerCase(), _id: { $ne: req.params.id } });
    if (existingEmployee) {
      return res.status(400).json({ message: "Another employee with this email already exists" });
    }

    // Update employee
    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        position: position.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        salary: Number(salary),
      },
      { new: true, runValidators: true } // ensures schema validation
    );

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    console.log("✅ Employee updated:", updatedEmployee);
    res.json(updatedEmployee);
  } catch (err) {
    console.error("❌ Error updating employee:", err.message);
    res.status(500).json({ message: "Failed to update employee", error: err.message });
  }
});


// ✅ DELETE employee
router.delete("/:id", async (req, res) => {
  try {
    console.log("🗑 Delete request:", req.params.id);

    const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);
    if (!deletedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json({ message: "Employee deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting employee:", err.message);
    res.status(500).json({ message: "Failed to delete employee", error: err.message });
  }
});

module.exports = router;