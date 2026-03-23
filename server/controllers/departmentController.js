// controllers/departmentController.js
const mongoose = require('mongoose');
const Department = require("../models/Department");
const Course = require("../models/Course");
const Student = require("../models/Student");
const Staff = require("../models/Staff");

// Add Department
exports.addDepartment = async (req, res) => {
  try {
    const { name, code, description } = req.body;
    
    if (!name || !code) {
      return res.status(400).json({ error: "Name and code are required" });
    }
    
    // Check if department already exists
    const existingDept = await Department.findOne({ 
      $or: [{ name }, { code: code.toUpperCase() }] 
    });
    
    if (existingDept) {
      return res.status(400).json({ 
        error: "Department with this name or code already exists" 
      });
    }
    
    const department = await Department.create({ 
      name, 
      code: code.toUpperCase(), 
      description 
    });
    
    res.status(201).json(department);
  } catch (error) {
    console.error("Error adding department:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Departments
exports.getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json(departments);
  } catch (error) {
    console.error("Error fetching departments:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Single Department with stats
exports.getDepartmentById = async (req, res) => {
  try {
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid department ID" });
    }
    
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ error: "Department not found" });
    }
    
    const courses = await Course.find({ departmentId: department._id });
    const students = await Student.find({ departmentId: department._id });
    const staff = await Staff.find({ departmentId: department._id });
    
    res.json({
      ...department.toObject(),
      stats: {
        courses: courses.length,
        students: students.length,
        staff: staff.length
      }
    });
  } catch (error) {
    console.error("Error fetching department:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update Department
exports.updateDepartment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid department ID" });
    }
    
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!department) {
      return res.status(404).json({ error: "Department not found" });
    }
    res.json(department);
  } catch (error) {
    console.error("Error updating department:", error);
    res.status(500).json({ error: error.message });
  }
};

// Delete Department
exports.deleteDepartment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid department ID" });
    }
    
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ error: "Department not found" });
    }
    
    // Check if department has students or staff before deleting
    const students = await Student.countDocuments({ departmentId: department._id });
    const staff = await Staff.countDocuments({ departmentId: department._id });
    
    if (students > 0 || staff > 0) {
      return res.status(400).json({ 
        error: `Cannot delete department. It has ${students} student(s) and ${staff} staff member(s) assigned.` 
      });
    }
    
    // Delete associated courses
    await Course.deleteMany({ departmentId: department._id });
    await Department.findByIdAndDelete(req.params.id);
    
    res.json({ msg: "Department deleted successfully", department });
  } catch (error) {
    console.error("Error deleting department:", error);
    res.status(500).json({ error: error.message });
  }
};

// Add Course
exports.addCourse = async (req, res) => {
  try {
    const { name, code, departmentId, credits, description } = req.body;
    
    if (!name || !departmentId) {
      return res.status(400).json({ error: "Course name and department are required" });
    }
    
    // Validate department ID
    if (!mongoose.Types.ObjectId.isValid(departmentId)) {
      return res.status(400).json({ error: "Invalid department ID" });
    }
    
    // Check if department exists
    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ error: "Department not found" });
    }
    
    // Check if course already exists in the department
    const existingCourse = await Course.findOne({ 
      departmentId, 
      name: { $regex: new RegExp(`^${name}$`, 'i') }
    });
    
    if (existingCourse) {
      return res.status(400).json({ 
        error: "Course with this name already exists in the department" 
      });
    }
    
    const course = await Course.create({ 
      name, 
      code: code ? code.toUpperCase() : name.substring(0, 3).toUpperCase(), 
      departmentId,
      credits: credits || 3,
      description
    });
    
    const populatedCourse = await Course.findById(course._id).populate("departmentId", "name code");
    res.status(201).json(populatedCourse);
  } catch (error) {
    console.error("Error adding course:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Courses
exports.getCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate("departmentId", "name code")
      .sort({ name: 1 });
    res.json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Courses by Department
exports.getCoursesByDepartment = async (req, res) => {
  try {
    const { deptId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(deptId)) {
      return res.status(400).json({ error: "Invalid department ID" });
    }
    
    const courses = await Course.find({ departmentId: deptId })
      .populate("departmentId", "name code")
      .sort({ name: 1 });
    res.json(courses);
  } catch (error) {
    console.error("Error fetching courses by department:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update Course
exports.updateCourse = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid course ID" });
    }
    
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate("departmentId", "name code");
    
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.json(course);
  } catch (error) {
    console.error("Error updating course:", error);
    res.status(500).json({ error: error.message });
  }
};

// Delete Course
exports.deleteCourse = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid course ID" });
    }
    
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.json({ msg: "Course deleted successfully", course });
  } catch (error) {
    console.error("Error deleting course:", error);
    res.status(500).json({ error: error.message });
  }
};