const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const Course = require("../models/Course");
const Staff = require("../models/Staff");
const User = require("../models/User");
const mongoose = require('mongoose');

// Mark attendance for multiple students
exports.markAttendance = async (req, res) => {
  try {
    const { date, courseId, attendanceRecords, remarks } = req.body;
    const userId = req.user.id;
    
    if (!date || !courseId || !attendanceRecords || !attendanceRecords.length) {
      return res.status(400).json({ error: "Date, course, and attendance records are required" });
    }
    
    // Verify course exists
    const course = await Course.findById(courseId).populate('departmentId');
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    
    // Find staff by user ID or email
    const user = await User.findById(userId);
    let staff = await Staff.findOne({ email: user.email });
    
    if (!staff) {
      // Create staff record if not exists
      staff = await Staff.create({
        name: user.name,
        email: user.email,
        departmentId: course.departmentId?._id,
        role: user.role || 'staff'
      });
    }
    
    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);
    
    const results = [];
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;
    let excusedCount = 0;
    
    // Process each attendance record
    for (const record of attendanceRecords) {
      const { studentId, status } = record;
      
      // Check if student exists
      const student = await Student.findById(studentId);
      if (!student) {
        console.log(`Student ${studentId} not found, skipping`);
        continue;
      }
      
      // Update counts
      if (status === 'Present') presentCount++;
      else if (status === 'Absent') absentCount++;
      else if (status === 'Late') lateCount++;
      else if (status === 'Excused') excusedCount++;
      
      // Check if attendance already exists
      let attendance = await Attendance.findOne({
        studentId,
        courseId,
        date: attendanceDate
      });
      
      if (attendance) {
        // Update existing record
        attendance.status = status;
        attendance.remarks = remarks || attendance.remarks;
        attendance.markedBy = staff._id;
        await attendance.save();
        results.push({ studentId, status: 'updated', attendance });
      } else {
        // Create new record
        attendance = await Attendance.create({
          studentId,
          courseId,
          date: attendanceDate,
          status,
          markedBy: staff._id,
          remarks
        });
        results.push({ studentId, status: 'created', attendance });
      }
    }
    
    res.json({ 
      message: "Attendance marked successfully", 
      records: results.length,
      date: attendanceDate,
      course: course.name,
      stats: {
        total: attendanceRecords.length,
        present: presentCount,
        absent: absentCount,
        late: lateCount,
        excused: excusedCount,
        attendanceRate: attendanceRecords.length > 0 ? ((presentCount + lateCount) / attendanceRecords.length * 100).toFixed(1) : 0
      },
      markedBy: staff.name
    });
  } catch (error) {
    console.error("Error marking attendance:", error);
    if (error.code === 11000) {
      return res.status(400).json({ error: "Duplicate attendance record" });
    }
    res.status(500).json({ error: error.message });
  }
};

// Get attendance for a specific student (with filters)
exports.getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { courseId, startDate, endDate } = req.query;
    
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ error: "Invalid student ID" });
    }
    
    // Build query
    let query = { studentId };
    
    if (courseId && mongoose.Types.ObjectId.isValid(courseId)) {
      query.courseId = courseId;
    }
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        query.date.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }
    
    const attendanceRecords = await Attendance.find(query)
      .populate('studentId', 'name email rollNumber')
      .populate('courseId', 'name code')
      .populate('markedBy', 'name email')
      .sort({ date: -1 });
    
    // Calculate attendance summary
    const summary = {
      totalClasses: attendanceRecords.length,
      present: attendanceRecords.filter(r => r.status === 'Present').length,
      absent: attendanceRecords.filter(r => r.status === 'Absent').length,
      late: attendanceRecords.filter(r => r.status === 'Late').length,
      excused: attendanceRecords.filter(r => r.status === 'Excused').length,
      percentage: 0
    };
    
    if (summary.totalClasses > 0) {
      const effectivePresent = summary.present + summary.late;
      summary.percentage = ((effectivePresent / summary.totalClasses) * 100).toFixed(2);
    }
    
    res.json({ attendanceRecords, summary });
  } catch (error) {
    console.error("Error fetching student attendance:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get attendance for a specific course and date (for staff marking)
exports.getCourseAttendance = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { date } = req.query;
    
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ error: "Invalid course ID" });
    }
    
    // Get all students in the course's department
    const course = await Course.findById(courseId).populate('departmentId');
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    
    const students = await Student.find({ departmentId: course.departmentId?._id })
      .select('name email rollNumber _id')
      .sort({ name: 1 });
    
    // Get existing attendance for the date
    let attendanceRecords = [];
    const attendanceDate = date ? new Date(date) : new Date();
    attendanceDate.setHours(0, 0, 0, 0);
    
    if (date) {
      attendanceRecords = await Attendance.find({
        courseId,
        date: attendanceDate
      }).populate('markedBy', 'name');
    }
    
    // Combine student list with existing attendance
    const studentAttendance = students.map(student => {
      const existing = attendanceRecords.find(r => r.studentId.toString() === student._id.toString());
      return {
        studentId: student._id,
        name: student.name,
        email: student.email,
        rollNumber: student.rollNumber || 'N/A',
        status: existing ? existing.status : 'Absent',
        attendanceId: existing ? existing._id : null,
        remarks: existing?.remarks || '',
        markedBy: existing?.markedBy?.name || 'Not marked'
      };
    });
    
    const stats = {
      total: studentAttendance.length,
      present: studentAttendance.filter(s => s.status === 'Present').length,
      absent: studentAttendance.filter(s => s.status === 'Absent').length,
      late: studentAttendance.filter(s => s.status === 'Late').length,
      excused: studentAttendance.filter(s => s.status === 'Excused').length,
      attendanceRate: 0
    };
    
    if (stats.total > 0) {
      stats.attendanceRate = ((stats.present + stats.late) / stats.total * 100).toFixed(1);
    }
    
    res.json({
      course: {
        id: course._id,
        name: course.name,
        code: course.code,
        department: course.departmentId?.name || 'N/A'
      },
      date: date || new Date().toISOString().split('T')[0],
      students: studentAttendance,
      stats
    });
  } catch (error) {
    console.error("Error fetching course attendance:", error);
    res.status(500).json({ error: error.message });
  }
};

// Delete attendance record
exports.deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid attendance ID" });
    }
    
    const attendance = await Attendance.findByIdAndDelete(id);
    if (!attendance) {
      return res.status(404).json({ error: "Attendance record not found" });
    }
    
    res.json({ message: "Attendance record deleted successfully", attendance });
  } catch (error) {
    console.error("Error deleting attendance:", error);
    res.status(500).json({ error: error.message });
  }
};