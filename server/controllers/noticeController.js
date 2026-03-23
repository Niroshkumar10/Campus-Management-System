const Notice = require("../models/Notice");
const User = require("../models/User");
const mongoose = require('mongoose');

// Create new notice (Admin/Staff only)
exports.createNotice = async (req, res) => {
  try {
    const { title, content, category, priority, targetAudience, expiryDate, important, attachments } = req.body;
    const userId = req.user.id;
    
    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required" });
    }
    
    // Get user details
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    const notice = await Notice.create({
      title,
      content,
      category: category || 'General',
      priority: priority || 'Medium',
      targetAudience: targetAudience || ['all'],
      expiryDate: expiryDate || null,
      important: important || false,
      attachments: attachments || [],
      postedBy: userId,
      postedByName: user.name,
      postedByRole: user.role
    });
    
    const populatedNotice = await Notice.findById(notice._id)
      .populate('postedBy', 'name email role');
    
    res.status(201).json(populatedNotice);
  } catch (error) {
    console.error("Error creating notice:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get all notices (with filters)
exports.getNotices = async (req, res) => {
  try {
    const { category, priority, status, search, limit = 50, page = 1 } = req.query;
    let query = {};
    
    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // Filter by priority
    if (priority && priority !== 'all') {
      query.priority = priority;
    }
    
    // Filter by status
    if (status === 'active') {
      query.isActive = true;
      query.$or = [
        { expiryDate: { $exists: false } },
        { expiryDate: { $gt: new Date() } }
      ];
    } else if (status === 'expired') {
      query.isActive = true;
      query.expiryDate = { $lte: new Date() };
    } else if (status === 'inactive') {
      query.isActive = false;
    }
    
    // Search in title and content
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Get user role for audience filtering
    const userRole = req.userDetails?.role || req.user?.role;
    if (userRole && userRole !== 'admin') {
      query.targetAudience = { $in: ['all', userRole] };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const notices = await Notice.find(query)
      .populate('postedBy', 'name email role')
      .sort({ important: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Notice.countDocuments(query);
    
    res.json({
      notices,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error("Error fetching notices:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get single notice by ID
exports.getNoticeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid notice ID" });
    }
    
    const notice = await Notice.findById(id)
      .populate('postedBy', 'name email role');
    
    if (!notice) {
      return res.status(404).json({ error: "Notice not found" });
    }
    
    // Increment view count
    await notice.incrementViews();
    
    res.json(notice);
  } catch (error) {
    console.error("Error fetching notice:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update notice (Admin/Staff only)
exports.updateNotice = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category, priority, targetAudience, expiryDate, important, isActive } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid notice ID" });
    }
    
    const notice = await Notice.findById(id);
    if (!notice) {
      return res.status(404).json({ error: "Notice not found" });
    }
    
    // Update fields
    if (title) notice.title = title;
    if (content) notice.content = content;
    if (category) notice.category = category;
    if (priority) notice.priority = priority;
    if (targetAudience) notice.targetAudience = targetAudience;
    if (expiryDate) notice.expiryDate = expiryDate;
    if (important !== undefined) notice.important = important;
    if (isActive !== undefined) notice.isActive = isActive;
    
    await notice.save();
    
    const updatedNotice = await Notice.findById(id)
      .populate('postedBy', 'name email role');
    
    res.json(updatedNotice);
  } catch (error) {
    console.error("Error updating notice:", error);
    res.status(500).json({ error: error.message });
  }
};

// Delete notice (Admin only)
exports.deleteNotice = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid notice ID" });
    }
    
    const notice = await Notice.findByIdAndDelete(id);
    if (!notice) {
      return res.status(404).json({ error: "Notice not found" });
    }
    
    res.json({ message: "Notice deleted successfully", notice });
  } catch (error) {
    console.error("Error deleting notice:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get notice statistics
exports.getNoticeStatistics = async (req, res) => {
  try {
    const stats = {
      total: await Notice.countDocuments(),
      active: await Notice.countDocuments({
        isActive: true,
        $or: [
          { expiryDate: { $exists: false } },
          { expiryDate: { $gt: new Date() } }
        ]
      }),
      expired: await Notice.countDocuments({
        isActive: true,
        expiryDate: { $lte: new Date() }
      }),
      byCategory: await Notice.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      byPriority: await Notice.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      urgent: await Notice.countDocuments({ priority: 'Urgent', isActive: true })
    };
    
    res.json(stats);
  } catch (error) {
    console.error("Error fetching notice statistics:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get recent notices for dashboard
exports.getRecentNotices = async (req, res) => {
  try {
    const userRole = req.userDetails?.role || req.user?.role;
    
    let query = {
      isActive: true,
      $or: [
        { expiryDate: { $exists: false } },
        { expiryDate: { $gt: new Date() } }
      ]
    };
    
    if (userRole !== 'admin') {
      query.targetAudience = { $in: ['all', userRole] };
    }
    
    const notices = await Notice.find(query)
      .populate('postedBy', 'name')
      .sort({ important: -1, createdAt: -1 })
      .limit(10);
    
    res.json(notices);
  } catch (error) {
    console.error("Error fetching recent notices:", error);
    res.status(500).json({ error: error.message });
  }
};