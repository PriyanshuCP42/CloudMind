// import authRoutes from './routes/auth.js'; // importing auth routes





// const jwt=require('jsonwebtoken');      // importing jsonwebtoken package
// // jwt → lets us issue tokens when a user logs in, so they can access private APIs.
// const bcrypt=require('bcryptjs');   // importing bcryptjs package
// // bcrypt → ensures we never store raw passwords, only hashed.


// const express = require('express');
// const multer = require('multer');
// const fs = require('fs');
// const path = require('path');
// const { v4: uuidv4 } = require('uuid');
// const pool = require('./models/db'); // your PostgreSQL connection
// require('dotenv').config();

// const app = express();
// app.use(express.json());
// app.use('/auth', authRoutes); // auth routes

// // Multer setup (initial upload to root uploads folder)
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, 'uploads/'); // initial upload
//   },
//   filename: function (req, file, cb) {
//     const uniqueName = uuidv4() + '-' + file.originalname;
//     cb(null, uniqueName);
//   }
// });

// const upload = multer({ storage });

// // ---------- Test Route ----------
// app.get('/test', (req, res) => {
//   res.send('Server is working!');
// });

// // ---------- Upload File ----------
// app.post('/upload', upload.single('file'), async (req, res) => {
//   const ownerId = req.body.owner_id;
//   if (!ownerId) return res.status(400).json({ message: 'owner_id is required' });

//   // Create user folder if not exists
//   const userDir = path.join(__dirname, 'uploads', ownerId);
//   if (!fs.existsSync(userDir)) fs.mkdirSync(userDir, { recursive: true });

//   // Move file to user folder
//   const oldPath = req.file.path;
//   const newPath = path.join(userDir, req.file.filename);
//   fs.renameSync(oldPath, newPath);

//   // Insert metadata into DB
//   try {
//     await pool.query(
//       'INSERT INTO files (id, file_name, file_path, file_size, mime_type, owner_id) VALUES ($1, $2, $3, $4, $5, $6)',
//       [uuidv4(), req.file.originalname, newPath, req.file.size, req.file.mimetype, ownerId]
//     );
//     res.json({ message: 'File uploaded successfully!' });
//   } catch (err) {
//     console.error('❌ Upload failed:', err);
//     res.status(500).json({ message: 'Server error', error: err.message });
//   }
// });

// // ---------- List User Files ----------
// app.get('/files', async (req, res) => {
//   const ownerId = req.query.owner_id;
//   if (!ownerId) return res.status(400).json({ message: 'owner_id is required' });

//   try {
//     const result = await pool.query('SELECT * FROM files WHERE owner_id = $1', [ownerId]);
//     res.json(result.rows);
//   } catch (err) {
//     console.error('❌ Fetch files failed:', err);
//     res.status(500).json({ message: 'Server error', error: err.message });
//   }
// });

// // ---------- Download File ----------
// app.get('/download/:id', async (req, res) => {
//   const fileId = req.params.id;

//   try {
//     const result = await pool.query('SELECT * FROM files WHERE id = $1', [fileId]);
//     if (result.rows.length === 0) return res.status(404).json({ message: 'File not found' });

//     const file = result.rows[0];
//     res.download(file.file_path, file.file_name);
//   } catch (err) {
//     console.error('❌ Download failed:', err);
//     res.status(500).json({ message: 'Server error', error: err.message });
//   }
// });

// // ---------- Delete File ----------
// app.delete('/file/:id', async (req, res) => {
//   const fileId = req.params.id;

//   try {
//     const result = await pool.query('SELECT * FROM files WHERE id = $1', [fileId]);
//     if (result.rows.length === 0) return res.status(404).json({ message: 'File not found' });

//     const file = result.rows[0];
//     fs.unlinkSync(file.file_path); // delete from filesystem
//     await pool.query('DELETE FROM files WHERE id = $1', [fileId]); // delete from DB

//     res.json({ message: 'File deleted successfully' });
//   } catch (err) {
//     console.error('❌ Delete failed:', err);
//     res.status(500).json({ message: 'Server error', error: err.message });
//   }
// });

// // ---------- Rename File ----------
// app.patch('/file/:id', async (req, res) => {
//   const fileId = req.params.id;
//   const { new_name } = req.body;
//   if (!new_name) return res.status(400).json({ message: 'new_name is required' });

//   try {
//     const result = await pool.query('SELECT * FROM files WHERE id = $1', [fileId]);
//     if (result.rows.length === 0) return res.status(404).json({ message: 'File not found' });

//     const file = result.rows[0];
//     const newPath = path.join(path.dirname(file.file_path), new_name);
//     fs.renameSync(file.file_path, newPath); // rename in filesystem
//     await pool.query('UPDATE files SET file_name=$1, file_path=$2 WHERE id=$3', [new_name, newPath, fileId]);

//     res.json({ message: 'File renamed successfully' });
//   } catch (err) {
//     console.error('❌ Rename failed:', err);
//     res.status(500).json({ message: 'Server error', error: err.message });
//   }
// });

// // ---------- Create Folder ----------
// app.post('/folder', (req, res) => {
//   const { folder_name, owner_id } = req.body;
//   if (!folder_name || !owner_id) return res.status(400).json({ message: 'folder_name and owner_id required' });

//   const folderPath = path.join(__dirname, 'uploads', owner_id.toString(), folder_name);
//   if (!fs.existsSync(folderPath)) fs.mkdirSync(folderPath, { recursive: true });

//   res.json({ message: 'Folder created successfully' });
// });

// // ---------- Start Server ----------
// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));



// server.js





import express from 'express';
import 'dotenv/config';
import authRoutes from './routes/auth.js';
import fileRoutes from './routes/file.js';

const app = express();
app.use(express.json());

// Mount routes
app.use('/auth', authRoutes);
app.use('/files', fileRoutes);

app.get('/', (req, res) => res.send('🚀 CloudMind Backend is running'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
