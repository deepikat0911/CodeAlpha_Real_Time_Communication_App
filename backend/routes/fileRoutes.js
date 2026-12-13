const express = require('express');
const { uploadFile, getFiles, downloadFile } = require('../controllers/fileController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/download/:id', downloadFile);
router.get('/:code', protect, getFiles);
router.post('/:code', protect, upload.single('file'), uploadFile);

module.exports = router;
