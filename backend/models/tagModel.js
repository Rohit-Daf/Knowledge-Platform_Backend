const db = require('../config/db');

async function findOrCreateTags(tagNames) {
  if (!Array.isArray(tagNames) || tagNames.length === 0) {
    return [];
  }

  const trimmed = tagNames
    .map((t) => (typeof t === 'string' ? t.trim() : ''))
    .filter((t) => t.length > 0);

  if (trimmed.length === 0) {
    return [];
  }

  const placeholders = trimmed.map(() => '?').join(',');

  const [existing] = await db.execute(
    `SELECT id, name FROM tags WHERE name IN (${placeholders})`,
    trimmed,
  );

  const existingNames = new Set(existing.map((t) => t.name));
  const toInsert = trimmed.filter((name) => !existingNames.has(name));

  if (toInsert.length > 0) {
    const valuesPlaceholders = toInsert.map(() => '(?)').join(',');
    await db.execute(
      `INSERT INTO tags (name) VALUES ${valuesPlaceholders}`,
      toInsert,
    );
  }

  const [all] = await db.execute(
    `SELECT id, name FROM tags WHERE name IN (${placeholders})`,
    trimmed,
  );

  return all;
}

async function setArticleTags(articleId, tagNames) {
  const tags = await findOrCreateTags(tagNames);

  await db.execute('DELETE FROM article_tags WHERE article_id = ?', [articleId]);

  if (tags.length === 0) {
    return [];
  }

  const valuesPlaceholders = tags.map(() => '(?, ?)').join(',');
  const values = [];

  tags.forEach((tag) => {
    values.push(articleId, tag.id);
  });

  await db.execute(
    `INSERT INTO article_tags (article_id, tag_id) VALUES ${valuesPlaceholders}`,
    values,
  );

  return tags;
}

async function getTagsForArticle(articleId) {
  const [rows] = await db.execute(
    `
      SELECT t.id, t.name
      FROM tags t
      INNER JOIN article_tags at ON at.tag_id = t.id
      WHERE at.article_id = ?
    `,
    [articleId],
  );

  return rows;
}

module.exports = {
  findOrCreateTags,
  setArticleTags,
  getTagsForArticle,
};

