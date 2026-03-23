const Staff = require("../models/Staff");

// Add Staff
exports.addStaff = async (req, res) => {
  try {
    const staff = await Staff.create(req.body);
    const populatedStaff = await Staff.findById(staff._id).populate("departmentId", "name");
    res.json(populatedStaff);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: "Email already exists" });
    }
    res.status(500).json({ error: error.message });
  }
};

// Get All Staff with populated department
exports.getStaff = async (req, res) => {
  try {
    const staff = await Staff.find().populate("departmentId", "name");
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Single Staff
exports.getStaffById = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id).populate("departmentId", "name");
    if (!staff) {
      return res.status(404).json({ error: "Staff not found" });
    }
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Staff
exports.updateStaff = async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate("departmentId", "name");
    
    if (!staff) {
      return res.status(404).json({ error: "Staff not found" });
    }
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete Staff
exports.deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findByIdAndDelete(req.params.id);
    if (!staff) {
      return res.status(404).json({ error: "Staff not found" });
    }
    res.json({ msg: "Staff deleted successfully", staff });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};