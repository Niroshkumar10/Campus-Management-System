const mongoose = require("mongoose");

const staffSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
    required: true
  },
  role: {
    type: String,
    enum: ['staff', 'faculty', 'hod', 'admin'],
    default: "staff"
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Staff", staffSchema);