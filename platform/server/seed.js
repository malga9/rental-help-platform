const bcrypt = require('bcryptjs');
const db = require('./db');

const admin = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
if (admin) {
  console.log('Admin already exists, skipping seed.');
  return;
}

const hash = bcrypt.hashSync('admin123', 10);
db.prepare('INSERT INTO users (username, password_hash, nickname, role) VALUES (?, ?, ?, ?)')
  .run('admin', hash, '平台管理员', 'admin');

console.log('Seed complete: admin/admin123');
