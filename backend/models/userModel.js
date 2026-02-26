const db = require('../config/db');

async function createUser({ username, email, passwordHash }) {
  const [result] = await db.execute(
    `
      INSERT INTO users (username, email, password_hash, created_at, updated_at)
      VALUES (?, ?, ?, NOW(), NOW())
    `,
    [username, email, passwordHash],
  );

  return { id: result.insertId, username, email };
}

async function getUserByEmail(email) {
  const [rows] = await db.execute(
    `
      SELECT id, username, email, password_hash
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [email],
  );

  return rows[0] || null;
}

async function getUserById(id) {
  const [rows] = await db.execute(
    `
      SELECT id, username, email
      FROM users
      WHERE id = ?
      LIMIT 1
    `,
    [id],
  );

  return rows[0] || null;
}

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
};

