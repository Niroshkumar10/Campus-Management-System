const router = require("express").Router();
const {
  applyLeave,
  getLeaves,
  getStudentLeaves,
  updateLeaveStatus,
  deleteLeave,
  getLeaveStatistics
} = require("../controllers/leaveController");
const { verifyToken, checkRole } = require("../middleware/authMiddleware");

// Staff/Admin routes
router.get("/", verifyToken, checkRole(['admin', 'staff', 'faculty']), getLeaves);
router.put("/:id", verifyToken, checkRole(['admin', 'staff', 'faculty']), updateLeaveStatus);
router.delete("/:id", verifyToken, checkRole(['admin', 'staff', 'faculty']), deleteLeave);
router.get("/statistics", verifyToken, checkRole(['admin', 'staff', 'faculty']), getLeaveStatistics);

// Student route (apply for leave)
router.post("/", verifyToken, applyLeave);
router.get("/student/:studentId", verifyToken, getStudentLeaves);

module.exports = router;