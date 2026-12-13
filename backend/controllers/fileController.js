const path = require('path');
const fs = require('fs');
const db = require('../config/db');
const { uploadDir } = require('../middleware/uploadMiddleware');

exports.uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file selected' });
    }

    const code = req.params.code.trim().toUpperCase();
    const meetingRes = await db.query('SELECT id FROM meetings WHERE meeting_code = $1', [code]);
    if (meetingRes.rows.length === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const { rows } = await db.query(
      `INSERT INTO shared_files (meeting_id, uploader_id, file_name, stored_name, file_path, file_type, file_size)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, file_name, stored_name, file_type, file_size, uploaded_at`,
      [
        meetingRes.rows[0].id,
        req.user.id,
        req.file.originalname,
        req.file.filename,
        req.file.path,
        req.file.mimetype,
        req.file.size,
      ]
    );

    const fileRecord = {
      ...rows[0],
      uploader_name: req.user.username,
    };

    res.status(201).json({ file: fileRecord });
  } catch (err) {
    next(err);
  }
};

exports.getFiles = async (req, res, next) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const meetingRes = await db.query('SELECT id FROM meetings WHERE meeting_code = $1', [code]);
    if (meetingRes.rows.length === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const { rows } = await db.query(
      `SELECT sf.id, sf.file_name, sf.stored_name, sf.file_type, sf.file_size, sf.uploaded_at,
              u.username AS uploader_name
       FROM shared_files sf
       JOIN users u ON sf.uploader_id = u.id
       WHERE sf.meeting_id = $1
       ORDER BY sf.uploaded_at DESC`,
      [meetingRes.rows[0].id]
    );

    res.json({ files: rows });
  } catch (err) {
    next(err);
  }
};

exports.downloadFile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rows } = await db.query('SELECT * FROM shared_files WHERE id = $1', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'File record not found' });
    }

    const file = rows[0];
    const resolvedPath = path.join(uploadDir, file.stored_name);

    if (!fs.existsSync(resolvedPath)) {
      return res.status(404).json({ message: 'File binary no longer available on server storage' });
    }

    res.download(resolvedPath, file.file_name);
  } catch (err) {
    next(err);
  }
};
