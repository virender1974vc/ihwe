const express = require("express");
const multer = require("multer");
const { sendCrmEmail } = require("../controllers/crmEmailController");
const { authMiddleware, crmStaffMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

// Use memory storage — files go directly as email attachments, no disk write
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 10 },
});

router.post("/send", authMiddleware, crmStaffMiddleware, upload.array("attachments", 10), sendCrmEmail);

module.exports = router;
