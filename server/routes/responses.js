const express = require('express');
const db = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

function getEffectiveDate() {
  const state = db.prepare('SELECT date_offset FROM demo_state WHERE id = 1').get();
  const offset = state ? state.date_offset : 0;
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

// POST /api/responses
router.post('/', authenticate, requireRole('employee'), (req, res) => {
  const { questionId, score } = req.body;
  const userId = req.user.id;
  const isDemo = req.user.isDemo;
  const today = getEffectiveDate();

  if (!questionId || !score) {
    return res.status(400).json({ error: 'questionId and score required' });
  }
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return res.status(400).json({ error: 'score must be integer 1-5' });
  }

  // Verify question exists
  const question = db.prepare('SELECT id FROM questions WHERE id = ?').get(questionId);
  if (!question) {
    return res.status(404).json({ error: 'Question not found' });
  }

  if (!isDemo) {
    // Regular employee: only one response per day total
    const existingToday = db.prepare(
      'SELECT id FROM responses WHERE user_id = ? AND answered_at = ?'
    ).get(userId, today);
    if (existingToday) {
      return res.status(409).json({ error: 'Already answered today' });
    }
  } else {
    // Demo employee: max 5 responses per day, one per question
    const existing = db.prepare(
      'SELECT id FROM responses WHERE user_id = ? AND question_id = ? AND answered_at = ?'
    ).get(userId, questionId, today);
    if (existing) {
      return res.status(409).json({ error: 'Already answered this question today' });
    }
    const countToday = db.prepare(
      'SELECT COUNT(*) as c FROM responses WHERE user_id = ? AND answered_at = ?'
    ).get(userId, today);
    if (countToday.c >= 5) {
      return res.status(409).json({ error: 'Demo limit: 5 questions per day reached' });
    }
  }

  try {
    db.prepare(
      'INSERT INTO responses (user_id, question_id, score, answered_at) VALUES (?, ?, ?, ?)'
    ).run(userId, questionId, score, today);
    res.status(201).json({ success: true, answeredAt: today });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Already answered this question today' });
    }
    throw err;
  }
});

module.exports = router;
