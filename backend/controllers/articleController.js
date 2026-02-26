const articleModel = require('../models/articleModel');
const tagModel = require('../models/tagModel');
const aiService = require('../services/aiService');

async function createArticle(req, res, next) {
  try {
    const { title, category, content, tags, isPublished, summary } = req.body;

    if (!title || !category || !content) {
      return res.status(400).json({ message: 'Title, category, and content are required' });
    }

    let finalSummary = summary || null;
    if (!finalSummary) {
      try {
        finalSummary = await aiService.summarize({ content });
      } catch (e) {
        finalSummary = null;
      }
    }

    const created = await articleModel.createArticle({
      authorId: req.user.id,
      title,
      category,
      content,
      summary: finalSummary,
      isPublished: isPublished !== false,
    });

    let parsedTags = [];
    if (typeof tags === 'string') {
      parsedTags = tags.split(',').map((t) => t.trim());
    } else if (Array.isArray(tags)) {
      parsedTags = tags;
    }

    if (parsedTags.length > 0) {
      await tagModel.setArticleTags(created.id, parsedTags);
    }

    const article = await articleModel.getArticleById(created.id);
    const articleTags = await tagModel.getTagsForArticle(created.id);

    return res.status(201).json({
      ...article,
      tags: articleTags.map((t) => t.name),
    });
  } catch (err) {
    return next(err);
  }
}

async function getArticles(req, res, next) {
  try {
    const { q, category, page = 1, limit = 10 } = req.query;
    const numericLimit = Number(limit) || 10;
    const numericPage = Number(page) || 1;
    const offset = (numericPage - 1) * numericLimit;

    const articles = await articleModel.getArticles({
      q,
      category,
      limit: numericLimit,
      offset,
    });

    return res.json({
      items: articles,
      page: numericPage,
      limit: numericLimit,
    });
  } catch (err) {
    return next(err);
  }
}

async function getArticleById(req, res, next) {
  try {
    const { id } = req.params;
    const article = await articleModel.getArticleById(id);

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    const tags = await tagModel.getTagsForArticle(id);

    return res.json({
      ...article,
      tags: tags.map((t) => t.name),
    });
  } catch (err) {
    return next(err);
  }
}

async function updateArticle(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await articleModel.getArticleById(id);

    if (!existing) {
      return res.status(404).json({ message: 'Article not found' });
    }

    if (existing.author_id !== req.user.id) {
      return res.status(403).json({ message: 'You are not allowed to edit this article' });
    }

    const { title, category, content, tags, isPublished, summary } = req.body;

    if (!title || !category || !content) {
      return res.status(400).json({ message: 'Title, category, and content are required' });
    }

    let finalSummary = summary || existing.summary;
    if (!finalSummary || content !== existing.content) {
      try {
        finalSummary = await aiService.summarize({ content });
      } catch (e) {
        finalSummary = existing.summary;
      }
    }

    await articleModel.updateArticle(id, {
      title,
      category,
      content,
      summary: finalSummary,
      isPublished: isPublished !== false,
    });

    let parsedTags = [];
    if (typeof tags === 'string') {
      parsedTags = tags.split(',').map((t) => t.trim());
    } else if (Array.isArray(tags)) {
      parsedTags = tags;
    }

    if (parsedTags.length > 0) {
      await tagModel.setArticleTags(id, parsedTags);
    }

    const article = await articleModel.getArticleById(id);
    const articleTags = await tagModel.getTagsForArticle(id);

    return res.json({
      ...article,
      tags: articleTags.map((t) => t.name),
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteArticle(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await articleModel.getArticleById(id);

    if (!existing) {
      return res.status(404).json({ message: 'Article not found' });
    }

    if (existing.author_id !== req.user.id) {
      return res.status(403).json({ message: 'You are not allowed to delete this article' });
    }

    await articleModel.deleteArticle(id);

    return res.json({ message: 'Article deleted' });
  } catch (err) {
    return next(err);
  }
}

async function getMyArticles(req, res, next) {
  try {
    const articles = await articleModel.getArticlesByAuthorId(req.user.id);
    return res.json({ items: articles });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createArticle,
  getArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
  getMyArticles,
};

