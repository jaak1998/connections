const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

function getEffectiveDate() {
  const state = db.prepare('SELECT date_offset FROM demo_state WHERE id = 1').get();
  const offset = state ? state.date_offset : 0;
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

// GET /api/demo/state
router.get('/state', authenticate, (req, res) => {
  const state = db.prepare('SELECT date_offset FROM demo_state WHERE id = 1').get();
  const offset = state ? state.date_offset : 0;
  const today = getEffectiveDate();
  res.json({ dateOffset: offset, effectiveDate: today });
});

// GET /api/demo/reset — delete demo.employee's responses for today
router.get('/reset', authenticate, (req, res) => {
  const today = getEffectiveDate();
  const demoUser = db.prepare("SELECT id FROM users WHERE username = 'demo.employee'").get();
  if (!demoUser) return res.status(404).json({ error: 'Demo employee not found' });

  const result = db.prepare(
    'DELETE FROM responses WHERE user_id = ? AND answered_at = ?'
  ).run(demoUser.id, today);

  res.json({ success: true, deletedCount: result.changes, effectiveDate: today });
});

// GET /api/demo/advance-day — increment date_offset by 1
router.get('/advance-day', authenticate, (req, res) => {
  db.prepare('UPDATE demo_state SET date_offset = date_offset + 1 WHERE id = 1').run();
  const state = db.prepare('SELECT date_offset FROM demo_state WHERE id = 1').get();
  const today = getEffectiveDate();
  res.json({ success: true, dateOffset: state.date_offset, effectiveDate: today });
});

module.exports = router;
