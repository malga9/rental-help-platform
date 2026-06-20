const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.post('/favorites/:postId', (req, res) => {
  const postId = parseInt(req.params.postId);
  const exist = db.prepare('SELECT id FROM favorites WHERE user_id = ? AND post_id = ?').get(req.user.id, postId);
  if (exist) return res.json({ message: '已收藏' });

  db.prepare('INSERT INTO favorites (user_id, post_id) VALUES (?, ?)').run(req.user.id, postId);
  res.json({ message: '收藏成功' });
});

router.delete('/favorites/:postId', (req, res) => {
  db.prepare('DELETE FROM favorites WHERE user_id = ? AND post_id = ?').run(req.user.id, parseInt(req.params.postId));
  res.json({ message: '已取消收藏' });
});

router.get('/favorites', (req, res) => {
  const favs = db.prepare(`
    SELECT p.*, u.nickname,
      (SELECT COUNT(*) FROM replies WHERE post_id = p.id) as reply_count
    FROM favorites f
    JOIN posts p ON f.post_id = p.id
    JOIN users u ON p.user_id = u.id
    WHERE f.user_id = ? ORDER BY f.created_at DESC
  `).all(req.user.id);
  res.json(favs);
});

module.exports = router;
