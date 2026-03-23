const router = require("express").Router();
const {
  addStudent,
  getStudents,
  deleteStudent,
  updateStudent
} = require("../controllers/studentController");

const { verifyToken } = require("../middleware/authMiddleware");

router.post("/", verifyToken, addStudent);
router.get("/", verifyToken, getStudents);
router.delete("/:id", verifyToken, deleteStudent);

router.put("/:id", verifyToken, updateStudent);

module.exports = router;