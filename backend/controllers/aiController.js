const aiService = require('../services/aiService');

async function improve(req, res, next) {
  try {
    const { title, content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const result = await aiService.improveContent({ title, content });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

async function summarize(req, res, next) {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const summary = await aiService.summarize({ content });

    return res.json({ summary });
  } catch (err) {
    return next(err);
  }
}

async function suggestTags(req, res, next) {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const tags = await aiService.suggestTags({ content });

    return res.json({ tags });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  improve,
  summarize,
  suggestTags,
};

