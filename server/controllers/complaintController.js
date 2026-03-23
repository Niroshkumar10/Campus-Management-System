const Complaint = require("../models/Complaint");
const Student = require("../models/Student");
const Staff = require("../models/Staff");
const mongoose = require('mongoose');

// Add complaint (Student)
exports.addComplaint = async (req, res) => {
  try {
    const { studentId, title, message, category, priority } = req.body;
    
    if (!studentId || !title || !message) {
      return res.status(400).json({ error: "Student ID, title, and message are required" });
    }
    
    // Verify student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    
    const complaint = await Complaint.create({
      studentId,
      title,
      message,
      category: category || 'Other',
      priority: priority || 'Medium',
      status: 'Pending'
    });
    
    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('studentId', 'name email year')
      .populate('staffId', 'name')
      .populate('resolvedBy', 'name');
    
    res.status(201).json(populatedComplaint);
  } catch (error) {
    console.error("Error adding complaint:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get all complaints (Admin/Staff)
exports.getComplaints = async (req, res) => {
  try {
    const { status, category, priority, studentId, fromDate, toDate } = req.query;
    let query = {};
    
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;
    if (studentId && mongoose.Types.ObjectId.isValid(studentId)) query.studentId = studentId;
    if (fromDate && toDate) {
      query.createdAt = {
        $gte: new Date(fromDate),
        $lte: new Date(toDate)
      };
    }
    
    const complaints = await Complaint.find(query)
      .populate('studentId', 'name email year')
      .populate('staffId', 'name')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 });
    
    res.json(complaints);
  } catch (error) {
    console.error("Error fetching complaints:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get complaints for a specific student
exports.getStudentComplaints = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ error: "Invalid student ID" });
    }
    
    const complaints = await Complaint.find({ studentId })
      .populate('staffId', 'name')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 });
    
    res.json(complaints);
  } catch (error) {
    console.error("Error fetching student complaints:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get single complaint by ID
exports.getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid complaint ID" });
    }
    
    const complaint = await Complaint.findById(id)
      .populate('studentId', 'name email year departmentId')
      .populate('staffId', 'name')
      .populate('resolvedBy', 'name')
      .populate('remarks.addedBy', 'name');
    
    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }
    
    res.json(complaint);
  } catch (error) {
    console.error("Error fetching complaint:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update complaint status (Staff/Admin)
exports.updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolution } = req.body;
    const staffId = req.user.id;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid complaint ID" });
    }
    
    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }
    
    complaint.status = status;
    complaint.staffId = staffId;
    
    if (status === 'Resolved' || status === 'Closed') {
      complaint.resolution = resolution || complaint.resolution;
      complaint.resolvedBy = staffId;
      complaint.resolvedDate = new Date();
    }
    
    await complaint.save();
    
    const updatedComplaint = await Complaint.findById(id)
      .populate('studentId', 'name email')
      .populate('staffId', 'name')
      .populate('resolvedBy', 'name');
    
    res.json(updatedComplaint);
  } catch (error) {
    console.error("Error updating complaint status:", error);
    res.status(500).json({ error: error.message });
  }
};

// Add remark to complaint
exports.addRemark = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const staffId = req.user.id;
    const staffName = req.userDetails?.name || 'Staff';
    
    if (!text) {
      return res.status(400).json({ error: "Remark text is required" });
    }
    
    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }
    
    complaint.remarks.push({
      text,
      addedBy: staffId,
      addedByName: staffName,
      addedAt: new Date()
    });
    
    await complaint.save();
    
    const updatedComplaint = await Complaint.findById(id)
      .populate('remarks.addedBy', 'name');
    
    res.json(updatedComplaint);
  } catch (error) {
    console.error("Error adding remark:", error);
    res.status(500).json({ error: error.message });
  }
};

// Delete complaint (Admin only)
exports.deleteComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid complaint ID" });
    }
    
    const complaint = await Complaint.findByIdAndDelete(id);
    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }
    
    res.json({ message: "Complaint deleted successfully" });
  } catch (error) {
    console.error("Error deleting complaint:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get complaint statistics
exports.getComplaintStatistics = async (req, res) => {
  try {
    const stats = {
      pending: await Complaint.countDocuments({ status: 'Pending' }),
      inProgress: await Complaint.countDocuments({ status: 'In Progress' }),
      resolved: await Complaint.countDocuments({ status: 'Resolved' }),
      rejected: await Complaint.countDocuments({ status: 'Rejected' }),
      total: await Complaint.countDocuments(),
      byCategory: await Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      byPriority: await Complaint.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ])
    };
    
    res.json(stats);
  } catch (error) {
    console.error("Error fetching complaint statistics:", error);
    res.status(500).json({ error: error.message });
  }
};