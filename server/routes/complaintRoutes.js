const router = require("express").Router();
const {
  addComplaint,
  getComplaints,
  getStudentComplaints,
  getComplaintById,
  updateComplaintStatus,
  addRemark,
  deleteComplaint,
  getComplaintStatistics
} = require("../controllers/complaintController");
const { verifyToken, checkRole } = require("../middleware/authMiddleware");

// Student routes
router.post("/", verifyToken, addComplaint);
router.get("/student/:studentId", verifyToken, getStudentComplaints);

// Staff/Admin routes
router.get("/", verifyToken, checkRole(['admin', 'staff', 'faculty']), getComplaints);
router.get("/statistics", verifyToken, checkRole(['admin', 'staff', 'faculty']), getComplaintStatistics);
router.get("/:id", verifyToken, checkRole(['admin', 'staff', 'faculty']), getComplaintById);
router.put("/:id", verifyToken, checkRole(['admin', 'staff', 'faculty']), updateComplaintStatus);
router.post("/:id/remark", verifyToken, checkRole(['admin', 'staff', 'faculty']), addRemark);
router.delete("/:id", verifyToken, checkRole(['admin']), deleteComplaint);

module.exports = router;