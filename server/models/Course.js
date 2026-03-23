// models/Course.js
const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  code: {
    type: String,
    trim: true,
    uppercase: true
  },
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: true,
    validate: {
      validator: async function(v) {
        const Department = mongoose.model('Department');
        const dept = await Department.findById(v);
        return dept !== null;
      },
      message: 'Department does not exist'
    }
  },
  credits: {
    type: Number,
    min: 0,
    max: 6,
    default: 3
  },
  description: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate courses in same department
courseSchema.index({ departmentId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Course', courseSchema);