const express = require('express');
const router = express.Router();
const { summarizeText, generateFlashcardsFromText } = require('../controllers/aiController');
const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

// Apply JWT protection to all AI routes
router.use(protect);

/**
 * @route   POST /api/ai/summarize
 * @desc    Generate summary from text or PDF
 * @access  Private (JWT required)
 * @body    { text?: string } or PDF file upload
 */
router.post('/summarize', upload.single('pdf'), summarizeText);

/**
 * @route   POST /api/ai/flashcards
 * @desc    Generate flashcards from text or PDF
 * @access  Private (JWT required)
 * @body    { text?: string } or PDF file upload
 */
router.post('/flashcards', upload.single('pdf'), generateFlashcardsFromText);

module.exports = router;
