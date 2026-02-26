const express = require('express');
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/improve', authMiddleware, aiController.improve);
router.post('/summarize', authMiddleware, aiController.summarize);
router.post('/suggest-tags', authMiddleware, aiController.suggestTags);

module.exports = router;

