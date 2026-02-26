const db = require('../config/db');

async function createArticle({
  authorId,
  title,
  category,
  content,
  summary,
  isPublished = true,
}) {
  const [result] = await db.execute(
    `
      INSERT INTO articles (author_id, title, category, content, summary, is_published, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
    `,
    [authorId, title, category, content, summary || null, isPublished ? 1 : 0],
  );

  return { id: result.insertId };
}

async function updateArticle(id, {
  title,
  category,
  content,
  summary,
  isPublished,
}) {
  await db.execute(
    `
      UPDATE articles
      SET title = ?, category = ?, content = ?, summary = ?, is_published = ?, updated_at = NOW()
      WHERE id = ?
    `,
    [title, category, content, summary || null, isPublished ? 1 : 0, id],
  );
}

async function deleteArticle(id) {
  await db.execute('DELETE FROM article_tags WHERE article_id = ?', [id]);
  await db.execute('DELETE FROM articles WHERE id = ?', [id]);
}

async function getArticleById(id) {
  const [rows] = await db.execute(
    `
      SELECT a.*, u.username AS author_username, u.email AS author_email
      FROM articles a
      INNER JOIN users u ON u.id = a.author_id
      WHERE a.id = ?
      LIMIT 1
    `,
    [id],
  );

  return rows[0] || null;
}

async function getArticles({
  q,
  category,
  limit = 10,
  offset = 0,
}) {
  const params = [];
  const conditions = ['a.is_published = 1'];

  if (q) {
    const like = `%${q}%`;
    conditions.push(
      '(a.title LIKE ? OR a.content LIKE ? OR EXISTS (SELECT 1 FROM article_tags at INNER JOIN tags t ON t.id = at.tag_id WHERE at.article_id = a.id AND t.name LIKE ?))',
    );
    params.push(like, like, like);
  }

  if (category) {
    conditions.push('a.category = ?');
    params.push(category);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const safeLimit = Number.isFinite(Number(limit)) ? Number.parseInt(limit, 10) : 10;
  const safeOffset = Number.isFinite(Number(offset)) ? Number.parseInt(offset, 10) : 0;

  const [rows] = await db.execute(
    `
      SELECT
        a.id,
        a.title,
        a.summary,
        a.category,
        a.created_at,
        u.username AS author_username
      FROM articles a
      INNER JOIN users u ON u.id = a.author_id
      ${whereClause}
      ORDER BY a.created_at DESC
      LIMIT ${safeLimit}
      OFFSET ${safeOffset}
    `,
    params,
  );

  return rows;
}

async function getArticlesByAuthorId(authorId) {
  const [rows] = await db.execute(
    `
      SELECT
        a.id,
        a.title,
        a.summary,
        a.category,
        a.created_at,
        a.updated_at
      FROM articles a
      WHERE a.author_id = ?
      ORDER BY a.created_at DESC
    `,
    [authorId],
  );

  return rows;
}

module.exports = {
  createArticle,
  updateArticle,
  deleteArticle,
  getArticleById,
  getArticles,
  getArticlesByAuthorId,
};

