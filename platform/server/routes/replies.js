const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.post('/posts/:id/replies', (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) return res.status(400).json({ error: '回复内容不能为空' });

  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: '帖子不存在' });
  if (post.status === 'closed') return res.status(403).json({ error: '帖子已关闭' });
  if (!post.reply_enabled) return res.status(403).json({ error: '回复功能已关闭' });

  const result = db.prepare('INSERT INTO replies (post_id, user_id, content) VALUES (?, ?, ?)')
    .run(post.id, req.user.id, content.trim());

  if (post.user_id !== req.user.id) {
    db.prepare('INSERT INTO notifications (user_id, post_id, reply_id, type) VALUES (?, ?, ?, ?)')
      .run(post.user_id, post.id, result.lastInsertRowid, 'reply');
  }

  db.prepare('UPDATE posts SET updated_at = datetime("now","localtime") WHERE id = ?').run(post.id);

  const reply = db.prepare(`
    SELECT r.*, u.nickname, u.avatar FROM replies r JOIN users u ON r.user_id = u.id WHERE r.id = ?
  `).get(result.lastInsertRowid);

  res.json(reply);
});

router.get('/posts/:id/replies', (req, res) => {
  const replies = db.prepare(`
    SELECT r.*, u.nickname, u.avatar, u.role as user_role
    FROM replies r JOIN users u ON r.user_id = u.id
    WHERE r.post_id = ? ORDER BY r.created_at ASC
  `).all(req.params.id);
  res.json(replies);
});

router.get('/notifications', (req, res) => {
  const notifs = db.prepare(`
    SELECT n.*, p.title as post_title, r.content as reply_preview, u2.nickname as reply_user
    FROM notifications n
    JOIN posts p ON n.post_id = p.id
    LEFT JOIN replies r ON n.reply_id = r.id
    LEFT JOIN users u2 ON r.user_id = u2.id
    WHERE n.user_id = ? ORDER BY n.created_at DESC LIMIT 50
  `).all(req.user.id);
  res.json(notifs);
});

router.put('/notifications/:id/read', (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ message: 'ok' });
});

router.get('/notifications/unread-count', (req, res) => {
  const { count } = db.prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0').get(req.user.id);
  res.json({ count });
});

module.exports = router;
