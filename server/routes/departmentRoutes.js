const router = require("express").Router();
const {
  addDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
  addCourse,
  getCourses,
  getCoursesByDepartment,
  updateCourse,
  deleteCourse
} = require("../controllers/departmentController");

const { verifyToken } = require("../middleware/authMiddleware");

// IMPORTANT: Specific routes must come BEFORE parameterized routes
// Course routes (specific paths first)
router.post("/course", verifyToken, addCourse);
router.get("/course", verifyToken, getCourses);
router.get("/course/department/:deptId", verifyToken, getCoursesByDepartment);
router.put("/course/:id", verifyToken, updateCourse);
router.delete("/course/:id", verifyToken, deleteCourse);

// Department routes (parameterized routes after specific ones)
router.post("/", verifyToken, addDepartment);
router.get("/", verifyToken, getDepartments);
router.get("/:id", verifyToken, getDepartmentById);
router.put("/:id", verifyToken, updateDepartment);
router.delete("/:id", verifyToken, deleteDepartment);

module.exports = router;