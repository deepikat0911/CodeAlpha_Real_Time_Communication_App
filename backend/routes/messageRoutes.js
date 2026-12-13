const express = require('express');
const { getMessages, postMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/:code', getMessages);
router.post('/:code', postMessage);

module.exports = router;
