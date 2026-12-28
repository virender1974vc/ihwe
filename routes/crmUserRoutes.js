const express = require("express");
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/crmUserController.js");

const { authMiddleware, adminMiddleware, crmStaffMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware, crmStaffMiddleware);

router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.post("/", adminMiddleware, createUser);
router.put("/:id", adminMiddleware, updateUser);
router.delete("/:id", adminMiddleware, deleteUser);

module.exports = router;
