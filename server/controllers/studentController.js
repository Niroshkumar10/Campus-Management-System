const Student = require("../models/Student");

// Add new student
exports.addStudent = async (req, res) => {
  try {
    const student = await Student.create(req.body);
    // Populate department details before sending response
    const populatedStudent = await Student.findById(student._id).populate("departmentId");
    res.json(populatedStudent);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: "Email already exists" });
    }
    res.status(500).json({ error: error.message });
  }
};

// Get all students with populated department
exports.getStudents = async (req, res) => {
  try {
    const students = await Student.find().populate("departmentId", "name");
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single student
exports.getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate("departmentId");
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update student
exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate("departmentId");
    
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete student
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json({ msg: "Deleted successfully", student });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};