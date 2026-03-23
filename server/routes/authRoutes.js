const router = require("express").Router();
const {
  register,
  login,
  getProfile,
  getAllUsers,
  updateUser,
  deleteUser,
  changePassword,
  logout
} = require("../controllers/authController");
const { verifyToken, checkRole } = require("../middleware/authMiddleware");

// Public routes
router.post("/login", login);
router.post("/logout", logout);

// Protected routes (require authentication)
router.get("/profile", verifyToken, getProfile);
router.post("/change-password", verifyToken, changePassword);

// Admin only routes
router.post("/register", verifyToken, checkRole(['admin']), register);
router.get("/users", verifyToken, checkRole(['admin']), getAllUsers);
router.put("/users/:id", verifyToken, checkRole(['admin']), updateUser);
router.delete("/users/:id", verifyToken, checkRole(['admin']), deleteUser);

module.exports = router;