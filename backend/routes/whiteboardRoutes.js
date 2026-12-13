const express = require('express');
const { getWhiteboard, saveWhiteboard } = require('../controllers/whiteboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/:code', getWhiteboard);
router.put('/:code', saveWhiteboard);

module.exports = router;
