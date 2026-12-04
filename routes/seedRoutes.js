const express = require('express');
const router = express.Router();
const { seedMasterData } = require('../controllers/seedMasterDataController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

// GET /api/seed/master-data
router.get('/master-data', authMiddleware, adminMiddleware, seedMasterData);

module.exports = router;
