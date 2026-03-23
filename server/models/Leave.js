const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Staff",
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true
  },
  reason: {
    type: String,
    required: true,
    trim: true
  },
  fromDate: {
    type: Date,
    required: true
  },
  toDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Cancelled'],
    default: "Pending"
  },
  remarks: {
    type: String,
    trim: true
  },
  appliedDate: {
    type: Date,
    default: Date.now
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Staff"
  },
  reviewedDate: Date,
  attendanceUpdated: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for faster queries
leaveSchema.index({ studentId: 1, status: 1 });
leaveSchema.index({ fromDate: -1, toDate: -1 });

module.exports = mongoose.model("Leave", leaveSchema);