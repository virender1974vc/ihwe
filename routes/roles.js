const express = require('express');
const router = express.Router();
const rolesController = require('../controllers/rolesController');
const { authMiddleware, adminMiddleware, crmStaffMiddleware } = require('../middleware/authMiddleware');

router.use(authMiddleware, crmStaffMiddleware);

// All role management routes (read allowed for all CRM staff for sidebar/permissions; write restricted to admin)
router.get('/', (req, res) => rolesController.getAllRoles(req, res));
router.post('/create', adminMiddleware, (req, res) => rolesController.createRole(req, res));
router.put('/update/:id', adminMiddleware, (req, res) => rolesController.updateRole(req, res));
router.delete('/delete/:id', adminMiddleware, (req, res) => rolesController.deleteRole(req, res));

module.exports = router;

