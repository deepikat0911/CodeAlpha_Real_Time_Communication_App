const express = require('express');
const {
  createMeeting,
  joinMeeting,
  getMeetingDetails,
  endMeeting,
  getDashboardStats,
  getMeetingHistory,
} = require('../controllers/meetingController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/history', getMeetingHistory);
router.post('/', createMeeting);
router.post('/:code/join', joinMeeting);
router.get('/:code', getMeetingDetails);
router.post('/:code/end', endMeeting);

module.exports = router;
