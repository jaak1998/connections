const express = require('express');
const db = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get effective date (applying demo offset)
function getEffectiveDate() {
  const state = db.prepare('SELECT date_offset FROM demo_state WHERE id = 1').get();
  const offset = state ? state.date_offset : 0;
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

function dayOfYear(dateStr) {
  const d = new Date(dateStr);
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d - start) / 86400000);
}

// GET /api/questions/today
router.get('/today', authenticate, requireRole('employee'), (req, res) => {
  const today = getEffectiveDate();
  const userId = req.user.id;
  const isDemo = req.user.isDemo;

  const allQuestions = db.prepare(
    'SELECT q.id, q.text, qc.id as categoryId, qc.name as categoryName FROM questions q JOIN question_categories qc ON q.category_id = qc.id ORDER BY q.id'
  ).all();

  const totalQ = allQuestions.length;
  const doy = dayOfYear(today);

  if (!isDemo) {
    // Regular employee: one question per day, offset by userId so different
    // employees answer different questions on the same day — this ensures every
    // category receives responses daily and trend charts have data every week.
    const qIndex = (doy + userId) % totalQ;
    const question = allQuestions[qIndex];

    // Check if already answered today
    const existing = db.prepare(
      'SELECT id FROM responses WHERE user_id = ? AND question_id = ? AND answered_at = ?'
    ).get(userId, question.id, today);

    if (existing) {
      return res.json({ status: 'completed', today });
    }

    return res.json({
      status: 'pending',
      today,
      question: { id: question.id, text: question.text },
      progress: { current: 1, total: 1 },
    });
  }

  // Demo employee: 1 question per category, cycling through 5 categories to
  // simulate answering one question each day over a working week.
  const DEMO_CATEGORY_ORDER = [
    'Team Collaboration',
    'Manager Support',
    'Company Values & Culture',
    'Training & Development',
    'Role Clarity',
  ];
  const MAX_DEMO = DEMO_CATEGORY_ORDER.length;

  const answered = db.prepare(
    'SELECT question_id FROM responses WHERE user_id = ? AND answered_at = ?'
  ).all(userId, today).map(r => r.question_id);

  const answeredSet = new Set(answered);

  // For each category, pick one question via day-of-year rotation
  const demoQuestions = DEMO_CATEGORY_ORDER.map(catName => {
    const catQuestions = allQuestions.filter(q => q.categoryName === catName);
    return catQuestions[(doy + userId) % catQuestions.length];
  });

  // Find first unanswered
  const nextQuestion = demoQuestions.find(q => !answeredSet.has(q.id));

  if (!nextQuestion) {
    return res.json({
      status: 'completed',
      today,
      progress: { current: MAX_DEMO, total: MAX_DEMO },
    });
  }

  const currentIndex = demoQuestions.indexOf(nextQuestion);

  return res.json({
    status: 'pending',
    today,
    question: { id: nextQuestion.id, text: nextQuestion.text, categoryName: nextQuestion.categoryName },
    progress: { current: currentIndex + 1, total: MAX_DEMO },
  });
});

module.exports = router;
