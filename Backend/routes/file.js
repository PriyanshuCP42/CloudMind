import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import pool from '../models/db.js';
import { authMiddleWare } from '../middleware/authmiddleware.js';
import { aiQueue } from '../queues/aiQueue.js'; // 🧠 Import AI queue

const router = express.Router();

// 🧱 Multer storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, uuidv4() + '-' + file.originalname),
});
const upload = multer({ storage });


// ✅ 1️⃣ UPLOAD FILE + Queue AI Job
router.post('/upload', authMiddleWare, upload.single('file'), async (req, res) => {
  try {
    const ownerId = req.user?.userId?.toString();
    if (!ownerId) return res.status(400).json({ message: 'Missing ownerId from JWT' });
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const userDir = path.join('uploads', ownerId);
    if (!fs.existsSync(userDir)) fs.mkdirSync(userDir, { recursive: true });

    const oldPath = req.file.path;
    const newPath = path.join(userDir, req.file.filename);
    fs.renameSync(oldPath, newPath);

    // 1️⃣ Insert file metadata in DB
    const result = await pool.query(
      `INSERT INTO files (id, file_name, file_path, file_size, mime_type, owner_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [uuidv4(), req.file.originalname, newPath, req.file.size, req.file.mimetype, ownerId]
    );

    const newFileId = result.rows[0].id;

    // 2️⃣ Add AI analysis job to Redis queue
    await aiQueue.add('analyze-file', {
      fileId: newFileId,
      filePath: newPath,
      mimeType: req.file.mimetype,
    });

    console.log('📤 Queued AI job for file:', newFileId);

    res.status(201).json({
      message: 'File uploaded successfully 🎉',
      note: 'AI analysis has been queued in the background 🧠',
    });
  } catch (err) {
    console.error('❌ Upload failed:', err);
    res.status(500).json({ message: 'Error uploading file', error: err.message });
  }
});


// ✅ 2️⃣ LIST USER FILES
router.get('/', authMiddleWare, async (req, res) => {
  try {
    const ownerId = req.user.userId?.toString();
    const result = await pool.query('SELECT * FROM files WHERE owner_id = $1', [ownerId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching files', error: err.message });
  }
});


// ✅ 3️⃣ DOWNLOAD FILE (fixed and cleaned)
router.get('/download/:id', authMiddleWare, async (req, res) => {
  try {
    let fileId = req.params.id.trim().replace(/[\r\n]+/g, '');
    console.log('🎯 Cleaned fileId:', fileId);

    if (!/^[0-9a-fA-F-]{36}$/.test(fileId)) {
      return res.status(400).json({ message: 'Invalid file ID format' });
    }

    const result = await pool.query('SELECT * FROM files WHERE id = $1', [fileId]);
    if (!result.rows.length) return res.status(404).json({ message: 'File not found' });

    const file = result.rows[0];
    res.download(file.file_path, file.file_name);
  } catch (err) {
    console.error('❌ Download failed:', err);
    res.status(500).json({ message: 'Error downloading file', error: err.message });
  }
});


// ✅ 4️⃣ DELETE FILE
router.delete('/:id', authMiddleWare, async (req, res) => {
  try {
    const fileId = req.params.id;
    const result = await pool.query('SELECT * FROM files WHERE id = $1', [fileId]);
    if (!result.rows.length) return res.status(404).json({ message: 'File not found' });

    const file = result.rows[0];
    if (fs.existsSync(file.file_path)) fs.unlinkSync(file.file_path);
    await pool.query('DELETE FROM files WHERE id = $1', [fileId]);

    res.json({ message: 'File deleted successfully 🗑️' });
  } catch (err) {
    console.error('❌ Delete failed:', err);
    res.status(500).json({ message: 'Error deleting file', error: err.message });
  }
});


// ✅ 5️⃣ RENAME FILE
router.patch('/:id', authMiddleWare, async (req, res) => {
  try {
    let fileId = req.params.id.trim().replace(/[\r\n]+/g, '');
    const { new_name } = req.body;

    if (!new_name) return res.status(400).json({ message: 'new_name is required' });
    const result = await pool.query('SELECT * FROM files WHERE id = $1', [fileId]);
    if (!result.rows.length) return res.status(404).json({ message: 'File not found' });

    const file = result.rows[0];
    const newPath = path.join(path.dirname(file.file_path), new_name);
    fs.renameSync(file.file_path, newPath);
    await pool.query('UPDATE files SET file_name=$1, file_path=$2 WHERE id=$3', [new_name, newPath, fileId]);

    res.json({ message: 'File renamed successfully ✏️' });
  } catch (err) {
    console.error('❌ Rename failed:', err);
    res.status(500).json({ message: 'Error renaming file', error: err.message });
  }
});


// ✅ 6️⃣ CREATE FOLDER
router.post('/folder', authMiddleWare, async (req, res) => {
  try {
    const ownerId = req.user?.userId?.toString();
    const { folder_name } = req.body;
    if (!folder_name) return res.status(400).json({ message: 'folder_name is required' });
    if (!ownerId) return res.status(400).json({ message: 'Missing ownerId from JWT' });

    const folderPath = path.join('uploads', ownerId, folder_name);
    if (fs.existsSync(folderPath)) {
      return res.status(400).json({ message: 'Folder already exists' });
    }

    fs.mkdirSync(folderPath, { recursive: true });
    res.status(201).json({ message: 'Folder created successfully 📁', path: folderPath });
  } catch (err) {
    console.error('❌ Folder creation failed:', err);
    res.status(500).json({ message: 'Error creating folder', error: err.message });
  }
});

export default router;
