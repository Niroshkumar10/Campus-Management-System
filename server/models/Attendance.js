const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  studentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Student",
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Late', 'Excused'],
    default: 'Absent'
  },
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Staff",
    required: true
  },
  remarks: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate attendance entries for same student, course, and date
attendanceSchema.index({ studentId: 1, courseId: 1, date: 1 }, { unique: true });

// Calculate attendance percentage for a student in a course
attendanceSchema.statics.getAttendancePercentage = async function(studentId, courseId) {
  const totalClasses = await this.countDocuments({ studentId, courseId });
  const presentClasses = await this.countDocuments({ 
    studentId, 
    courseId, 
    status: { $in: ['Present', 'Late'] } // Late counts as present
  });
  
  if (totalClasses === 0) return 0;
  return ((presentClasses / totalClasses) * 100).toFixed(2);
};

module.exports = mongoose.model("Attendance", attendanceSchema);