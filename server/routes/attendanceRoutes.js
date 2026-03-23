const router = require("express").Router();
const {
  markAttendance,
  getStudentAttendance,
  getCourseAttendance,
  deleteAttendance
} = require("../controllers/attendanceController");
const { verifyToken, checkRole } = require("../middleware/authMiddleware");

// Staff/Admin routes
router.post("/", verifyToken, checkRole(['admin', 'staff', 'faculty']), markAttendance);
router.get("/course/:courseId", verifyToken, checkRole(['admin', 'staff', 'faculty']), getCourseAttendance);
router.delete("/:id", verifyToken, checkRole(['admin', 'staff', 'faculty']), deleteAttendance);

// Student route (view own attendance)
router.get("/student/:studentId", verifyToken, getStudentAttendance);

module.exports = router;