const Leave = require("../models/Leave");
const Student = require("../models/Student");
const Staff = require("../models/Staff");
const Course = require("../models/Course");
const Attendance = require("../models/Attendance");
const mongoose = require('mongoose');

// Apply for leave (Student)
exports.applyLeave = async (req, res) => {
  try {
    const { studentId, staffId, courseId, reason, fromDate, toDate } = req.body;
    
    if (!studentId || !staffId || !courseId || !reason || !fromDate || !toDate) {
      return res.status(400).json({ error: "All fields are required" });
    }
    
    // Validate dates
    const from = new Date(fromDate);
    const to = new Date(toDate);
    
    if (from > to) {
      return res.status(400).json({ error: "From date cannot be after to date" });
    }
    
    // Check for overlapping leave requests
    const existingLeave = await Leave.findOne({
      studentId,
      status: { $in: ['Pending', 'Approved'] },
      $or: [
        { fromDate: { $lte: to }, toDate: { $gte: from } }
      ]
    });
    
    if (existingLeave) {
      return res.status(400).json({ error: "You already have a pending or approved leave for this period" });
    }
    
    const leave = await Leave.create({
      studentId,
      staffId,
      courseId,
      reason,
      fromDate: from,
      toDate: to
    });
    
    const populatedLeave = await Leave.findById(leave._id)
      .populate('studentId', 'name email')
      .populate('staffId', 'name')
      .populate('courseId', 'name code');
    
    res.status(201).json(populatedLeave);
  } catch (error) {
    console.error("Error applying for leave:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get all leaves (Admin/Staff)
exports.getLeaves = async (req, res) => {
  try {
    const { status, studentId, courseId, fromDate, toDate } = req.query;
    let query = {};
    
    if (status) query.status = status;
    if (studentId && mongoose.Types.ObjectId.isValid(studentId)) query.studentId = studentId;
    if (courseId && mongoose.Types.ObjectId.isValid(courseId)) query.courseId = courseId;
    if (fromDate && toDate) {
      query.fromDate = { $gte: new Date(fromDate) };
      query.toDate = { $lte: new Date(toDate) };
    }
    
    const leaves = await Leave.find(query)
      .populate('studentId', 'name email year')
      .populate('staffId', 'name')
      .populate('courseId', 'name code')
      .populate('reviewedBy', 'name')
      .sort({ appliedDate: -1 });
    
    res.json(leaves);
  } catch (error) {
    console.error("Error fetching leaves:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get leaves for a specific student
exports.getStudentLeaves = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ error: "Invalid student ID" });
    }
    
    const leaves = await Leave.find({ studentId })
      .populate('courseId', 'name code')
      .populate('staffId', 'name')
      .sort({ appliedDate: -1 });
    
    res.json(leaves);
  } catch (error) {
    console.error("Error fetching student leaves:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update leave status (Approve/Reject)
exports.updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;
    const staffId = req.user.id;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid leave ID" });
    }
    
    const leave = await Leave.findById(id)
      .populate('studentId', 'name email')
      .populate('courseId', 'name code');
    
    if (!leave) {
      return res.status(404).json({ error: "Leave request not found" });
    }
    
    const oldStatus = leave.status;
    leave.status = status;
    leave.remarks = remarks || leave.remarks;
    leave.reviewedBy = staffId;
    leave.reviewedDate = new Date();
    
    await leave.save();
    
    // If leave is approved, update attendance records
    if (status === 'Approved' && oldStatus !== 'Approved') {
      await updateAttendanceForLeave(leave);
    }
    
    // If leave was approved and now rejected, revert attendance
    if (status === 'Rejected' && oldStatus === 'Approved') {
      await revertAttendanceForLeave(leave);
    }
    
    const updatedLeave = await Leave.findById(id)
      .populate('studentId', 'name email')
      .populate('staffId', 'name')
      .populate('courseId', 'name code')
      .populate('reviewedBy', 'name');
    
    res.json(updatedLeave);
  } catch (error) {
    console.error("Error updating leave status:", error);
    res.status(500).json({ error: error.message });
  }
};

// Helper function to update attendance for approved leave
async function updateAttendanceForLeave(leave) {
  try {
    const fromDate = new Date(leave.fromDate);
    const toDate = new Date(leave.toDate);
    const currentDate = new Date(fromDate);
    
    // Get all dates between fromDate and toDate
    const dateRange = [];
    while (currentDate <= toDate) {
      dateRange.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // Update attendance for each date
    for (const date of dateRange) {
      const existingAttendance = await Attendance.findOne({
        studentId: leave.studentId._id,
        courseId: leave.courseId._id,
        date: date
      });
      
      if (existingAttendance) {
        // Update existing attendance to 'Excused'
        existingAttendance.status = 'Excused';
        existingAttendance.remarks = `Leave approved: ${leave.reason}`;
        await existingAttendance.save();
      } else {
        // Create new attendance record with 'Excused' status
        await Attendance.create({
          studentId: leave.studentId._id,
          courseId: leave.courseId._id,
          date: date,
          status: 'Excused',
          remarks: `Leave approved: ${leave.reason}`,
          markedBy: leave.reviewedBy
        });
      }
    }
    
    leave.attendanceUpdated = true;
    await leave.save();
    
    console.log(`Attendance updated for leave ${leave._id} from ${fromDate} to ${toDate}`);
  } catch (error) {
    console.error("Error updating attendance for leave:", error);
  }
}

// Helper function to revert attendance when leave is rejected
async function revertAttendanceForLeave(leave) {
  try {
    const fromDate = new Date(leave.fromDate);
    const toDate = new Date(leave.toDate);
    const currentDate = new Date(fromDate);
    
    // Get all dates between fromDate and toDate
    const dateRange = [];
    while (currentDate <= toDate) {
      dateRange.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // Delete or revert attendance records
    for (const date of dateRange) {
      await Attendance.deleteMany({
        studentId: leave.studentId._id,
        courseId: leave.courseId._id,
        date: date,
        remarks: { $regex: `Leave approved: ${leave.reason}` }
      });
    }
    
    leave.attendanceUpdated = false;
    await leave.save();
    
    console.log(`Attendance reverted for leave ${leave._id}`);
  } catch (error) {
    console.error("Error reverting attendance for leave:", error);
  }
}

// Delete leave (Admin only)
exports.deleteLeave = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid leave ID" });
    }
    
    const leave = await Leave.findByIdAndDelete(id);
    if (!leave) {
      return res.status(404).json({ error: "Leave request not found" });
    }
    
    // If leave was approved, revert attendance
    if (leave.status === 'Approved' && leave.attendanceUpdated) {
      await revertAttendanceForLeave(leave);
    }
    
    res.json({ message: "Leave request deleted successfully" });
  } catch (error) {
    console.error("Error deleting leave:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get leave statistics
exports.getLeaveStatistics = async (req, res) => {
  try {
    const stats = {
      pending: await Leave.countDocuments({ status: 'Pending' }),
      approved: await Leave.countDocuments({ status: 'Approved' }),
      rejected: await Leave.countDocuments({ status: 'Rejected' }),
      total: await Leave.countDocuments()
    };
    
    res.json(stats);
  } catch (error) {
    console.error("Error fetching leave statistics:", error);
    res.status(500).json({ error: error.message });
  }
};