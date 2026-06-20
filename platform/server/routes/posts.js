const express = require('express');
const db = require('../db');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const router = express.Router();
const PAGE_SIZE = 20;

router.use(authMiddleware);

router.get('/', (req, res) => {
  const { category, page = 1 } = req.query;
  const offset = (parseInt(page) - 1) * PAGE_SIZE;

  let query, countQuery, params;
  if (category && category !== 'all') {
    query = `
      SELECT p.*, u.nickname, u.avatar, u.role as user_role,
        (SELECT COUNT(*) FROM replies WHERE post_id = p.id) as reply_count,
        (SELECT COUNT(*) FROM favorites WHERE post_id = p.id) as fav_count
      FROM posts p JOIN users u ON p.user_id = u.id
      WHERE p.category = ? AND (p.status = 'open' OR ? IN (SELECT id FROM users WHERE role='admin'))
      ORDER BY p.updated_at DESC LIMIT ? OFFSET ?
    `;
    countQuery = 'SELECT COUNT(*) as total FROM posts WHERE category = ?';
    const isAdmin = req.user.role === 'admin';
    params = isAdmin ? [category, req.user.id, PAGE_SIZE, offset] : [category, -1, PAGE_SIZE, offset];
  } else {
    query = `
      SELECT p.*, u.nickname, u.avatar, u.role as user_role,
        (SELECT COUNT(*) FROM replies WHERE post_id = p.id) as reply_count,
        (SELECT COUNT(*) FROM favorites WHERE post_id = p.id) as fav_count
      FROM posts p JOIN users u ON p.user_id = u.id
      ORDER BY p.updated_at DESC LIMIT ? OFFSET ?
    `;
    countQuery = 'SELECT COUNT(*) as total FROM posts';
    params = [PAGE_SIZE, offset];
  }

  const posts = db.prepare(query).all(...params);
  const { total } = category && category !== 'all'
    ? db.prepare(countQuery).get(category)
    : db.prepare(countQuery).get();

  res.json({ posts, total, page: parseInt(page), totalPages: Math.ceil(total / PAGE_SIZE) });
});

router.get('/mine', (req, res) => {
  const posts = db.prepare(`
    SELECT p.*, u.nickname,
      (SELECT COUNT(*) FROM replies WHERE post_id = p.id) as reply_count
    FROM posts p JOIN users u ON p.user_id = u.id
    WHERE p.user_id = ? ORDER BY p.created_at DESC
  `).all(req.user.id);
  res.json(posts);
});

router.get('/:id', (req, res) => {
  const post = db.prepare(`
    SELECT p.*, u.nickname, u.avatar, u.role as user_role,
      (SELECT COUNT(*) FROM replies WHERE post_id = p.id) as reply_count,
      (SELECT COUNT(*) FROM favorites WHERE post_id = p.id) as fav_count
    FROM posts p JOIN users u ON p.user_id = u.id
    WHERE p.id = ?
  `).get(req.params.id);

  if (!post) return res.status(404).json({ error: '帖子不存在' });

  const userFav = db.prepare('SELECT id FROM favorites WHERE user_id = ? AND post_id = ?').get(req.user.id, post.id);
  post.is_favorited = !!userFav;

  res.json(post);
});

router.post('/', (req, res) => {
  const { title, content, category } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: '标题不能为空' });

  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.user.id);
  const isOfficial = user.role === 'admin' && req.body.is_official ? 1 : 0;

  const result = db.prepare(
    'INSERT INTO posts (user_id, title, content, category, is_official) VALUES (?, ?, ?, ?, ?)'
  ).run(req.user.id, title.trim(), content || '', category || 'other', isOfficial);

  res.json({ id: result.lastInsertRowid, message: '发布成功' });
});

router.put('/:id', (req, res) => {
  const { title, content, category } = req.body;
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: '帖子不存在' });

  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.user.id);
  if (post.user_id !== req.user.id && user.role !== 'admin') {
    return res.status(403).json({ error: '无权操作' });
  }

  db.prepare('UPDATE posts SET title = ?, content = ?, category = ?, updated_at = datetime("now","localtime") WHERE id = ?')
    .run(title?.trim() || post.title, content ?? post.content, category || post.category, post.id);
  res.json({ message: '更新成功' });
});

router.put('/:id/status', (req, res) => {
  const { status } = req.body;
  if (!['open', 'closed'].includes(status)) return res.status(400).json({ error: '状态无效' });

  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: '帖子不存在' });

  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.user.id);
  if (post.user_id !== req.user.id && user.role !== 'admin') {
    return res.status(403).json({ error: '无权操作' });
  }

  db.prepare('UPDATE posts SET status = ?, updated_at = datetime("now","localtime") WHERE id = ?').run(status, post.id);
  res.json({ message: status === 'closed' ? '帖子已关闭' : '帖子已开启' });
});

router.put('/:id/reply-toggle', (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: '帖子不存在' });

  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.user.id);
  if (post.user_id !== req.user.id && user.role !== 'admin') {
    return res.status(403).json({ error: '无权操作' });
  }

  const newVal = post.reply_enabled ? 0 : 1;
  db.prepare('UPDATE posts SET reply_enabled = ?, updated_at = datetime("now","localtime") WHERE id = ?').run(newVal, post.id);
  res.json({ reply_enabled: newVal, message: newVal ? '回复已开启' : '回复已关闭' });
});

router.delete('/:id', (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: '帖子不存在' });

  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.user.id);
  if (post.user_id !== req.user.id && user.role !== 'admin') {
    return res.status(403).json({ error: '无权操作' });
  }

  db.prepare('DELETE FROM notifications WHERE post_id = ?').run(post.id);
  db.prepare('DELETE FROM favorites WHERE post_id = ?').run(post.id);
  db.prepare('DELETE FROM replies WHERE post_id = ?').run(post.id);
  db.prepare('DELETE FROM posts WHERE id = ?').run(post.id);
  res.json({ message: '删除成功' });
});

module.exports = router;
