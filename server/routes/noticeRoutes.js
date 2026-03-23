const router = require("express").Router();
const {
  createNotice,
  getNotices,
  getNoticeById,
  updateNotice,
  deleteNotice,
  getNoticeStatistics,
  getRecentNotices
} = require("../controllers/noticeController");
const { verifyToken, checkRole } = require("../middleware/authMiddleware");

// Public routes (authenticated users)
router.get("/", verifyToken, getNotices);
router.get("/recent", verifyToken, getRecentNotices);
router.get("/statistics", verifyToken, getNoticeStatistics);
router.get("/:id", verifyToken, getNoticeById);

// Staff/Admin only routes
router.post("/", verifyToken, checkRole(['admin', 'staff', 'faculty']), createNotice);
router.put("/:id", verifyToken, checkRole(['admin', 'staff', 'faculty']), updateNotice);
router.delete("/:id", verifyToken, checkRole(['admin']), deleteNotice);

module.exports = router;