const express = require("express");
const router = express.Router();
const leadController = require("../controllers/leadController");
const { authMiddleware, crmStaffMiddleware } = require("../middleware/authMiddleware");

router.get("/individual", authMiddleware, crmStaffMiddleware, leadController.getIndividualLeads);
router.post("/individual", leadController.createIndividualLead);
router.put("/individual/:id", authMiddleware, crmStaffMiddleware, leadController.updateIndividualLead);
router.delete("/individual/:id", authMiddleware, crmStaffMiddleware, leadController.deleteIndividualLead);

router.get("/corporate", authMiddleware, crmStaffMiddleware, leadController.getCorporateLeads);
router.post("/corporate", leadController.createCorporateLead);
router.put("/corporate/:id", authMiddleware, crmStaffMiddleware, leadController.updateCorporateLead);
router.delete("/corporate/:id", authMiddleware, crmStaffMiddleware, leadController.deleteCorporateLead);

module.exports = router;
