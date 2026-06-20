const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar_${req.user.id}_${Date.now()}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('仅支持图片'));
    cb(null, true);
  }
});

router.put('/profile', (req, res) => {
  const { nickname } = req.body;
  if (!nickname || !nickname.trim()) return res.status(400).json({ error: '昵称不能为空' });
  db.prepare('UPDATE users SET nickname = ?, updated_at = datetime("now","localtime") WHERE id = ?')
    .run(nickname.trim(), req.user.id);
  res.json({ message: '修改成功', nickname: nickname.trim() });
});

router.post('/avatar', upload.single('avatar'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '请选择图片' });
  const avatarUrl = `/uploads/${req.file.filename}`;
  db.prepare('UPDATE users SET avatar = ?, updated_at = datetime("now","localtime") WHERE id = ?')
    .run(avatarUrl, req.user.id);
  res.json({ avatar: avatarUrl });
});

module.exports = router;
