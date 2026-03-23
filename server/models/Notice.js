const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['General', 'Academic', 'Exam', 'Event', 'Holiday', 'Urgent', 'Important'],
    default: 'General'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  postedByName: {
    type: String,
    required: true
  },
  postedByRole: {
    type: String,
    enum: ['admin', 'staff', 'faculty'],
    required: true
  },
  targetAudience: {
    type: [String],
    enum: ['all', 'students', 'staff', 'faculty'],
    default: ['all']
  },
  expiryDate: {
    type: Date
  },
  attachments: [{
    filename: String,
    url: String,
    size: Number
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  views: {
    type: Number,
    default: 0
  },
  important: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for faster queries
noticeSchema.index({ createdAt: -1 });
noticeSchema.index({ priority: 1, createdAt: -1 });
noticeSchema.index({ category: 1, createdAt: -1 });
noticeSchema.index({ expiryDate: 1 });

// Virtual for checking if notice is expired
noticeSchema.virtual('isExpired').get(function() {
  if (!this.expiryDate) return false;
  return new Date() > this.expiryDate;
});

// Method to increment views
noticeSchema.methods.incrementViews = async function() {
  this.views += 1;
  await this.save();
  return this.views;
};

module.exports = mongoose.model("Notice", noticeSchema);