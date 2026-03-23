const router = require("express").Router();
const {
  addStaff,
  getStaff,
  getStaffById,
  updateStaff,
  deleteStaff
} = require("../controllers/staffController");

const { verifyToken } = require("../middleware/authMiddleware");

router.post("/", verifyToken, addStaff);
router.get("/", verifyToken, getStaff);
router.get("/:id", verifyToken, getStaffById);
router.put("/:id", verifyToken, updateStaff);
router.delete("/:id", verifyToken, deleteStaff);

module.exports = router;