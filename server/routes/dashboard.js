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

function buildDashboardData(userIds, today) {
  if (userIds.length === 0) {
    return {
      today,
      totalEmployees: 0,
      todayResponseRate: { responded: 0, total: 0 },
      categoryScores: [],
      weeklyTrend: [],
      monthlyTrend: [],
    };
  }

  const placeholders = userIds.map(() => '?').join(',');

  // Today's response rate
  const todayResponded = db.prepare(
    `SELECT COUNT(DISTINCT user_id) as c FROM responses WHERE user_id IN (${placeholders}) AND answered_at = ?`
  ).get(...userIds, today);

  // Category scores (all time for these users)
  const categoryScores = db.prepare(
    `SELECT
       qc.id        AS categoryId,
       qc.name      AS categoryName,
       AVG(r.score) AS avgScore,
       COUNT(r.id)  AS totalResponses,
       SUM(CASE WHEN r.score = 1 THEN 1 ELSE 0 END) AS score1,
       SUM(CASE WHEN r.score = 2 THEN 1 ELSE 0 END) AS score2,
       SUM(CASE WHEN r.score = 3 THEN 1 ELSE 0 END) AS score3,
       SUM(CASE WHEN r.score = 4 THEN 1 ELSE 0 END) AS score4,
       SUM(CASE WHEN r.score = 5 THEN 1 ELSE 0 END) AS score5
     FROM responses r
     JOIN questions q ON r.question_id = q.id
     JOIN question_categories qc ON q.category_id = qc.id
     WHERE r.user_id IN (${placeholders})
     GROUP BY qc.id
     ORDER BY qc.id`
  ).all(...userIds).map(row => ({
    categoryId: row.categoryId,
    categoryName: row.categoryName,
    avgScore: Math.round(row.avgScore * 100) / 100,
    totalResponses: row.totalResponses,
    distribution: [row.score1, row.score2, row.score3, row.score4, row.score5],
  }));

  // Weekly trend (last 12 weeks)
  const weeklyTrend = db.prepare(
    `SELECT
       strftime('%Y-W%W', answered_at) AS week,
       AVG(score)                      AS avgScore,
       COUNT(DISTINCT user_id)         AS respondentCount
     FROM responses
     WHERE user_id IN (${placeholders})
       AND answered_at >= date(?, '-84 days')
     GROUP BY week
     ORDER BY week`
  ).all(...userIds, today).map(row => ({
    week: row.week,
    avgScore: Math.round(row.avgScore * 100) / 100,
    respondentCount: row.respondentCount,
  }));

  // Monthly trend (last 6 months)
  const monthlyTrend = db.prepare(
    `SELECT
       strftime('%Y-%m', answered_at) AS month,
       AVG(score)                     AS avgScore,
       COUNT(DISTINCT user_id)        AS respondentCount
     FROM responses
     WHERE user_id IN (${placeholders})
       AND answered_at >= date(?, '-180 days')
     GROUP BY month
     ORDER BY month`
  ).all(...userIds, today).map(row => ({
    month: row.month,
    avgScore: Math.round(row.avgScore * 100) / 100,
    respondentCount: row.respondentCount,
  }));

  // Per-category weekly and monthly trends (for category drill-down)
  const allCatIds = db.prepare('SELECT id FROM question_categories ORDER BY id').all().map(r => r.id);

  const catWeeklyStmt = db.prepare(
    `SELECT strftime('%Y-W%W', r.answered_at) AS week,
            AVG(r.score)                       AS avgScore,
            COUNT(DISTINCT r.user_id)          AS respondentCount
     FROM responses r
     JOIN questions q ON r.question_id = q.id
     WHERE r.user_id IN (${placeholders})
       AND r.answered_at >= date(?, '-84 days')
       AND q.category_id = ?
     GROUP BY week ORDER BY week`
  );
  const catMonthlyStmt = db.prepare(
    `SELECT strftime('%Y-%m', r.answered_at)  AS month,
            AVG(r.score)                       AS avgScore,
            COUNT(DISTINCT r.user_id)          AS respondentCount
     FROM responses r
     JOIN questions q ON r.question_id = q.id
     WHERE r.user_id IN (${placeholders})
       AND r.answered_at >= date(?, '-180 days')
       AND q.category_id = ?
     GROUP BY month ORDER BY month`
  );

  const categoryTrends = {};
  for (const catId of allCatIds) {
    categoryTrends[catId] = {
      weeklyTrend: catWeeklyStmt.all(...userIds, today, catId).map(row => ({
        week: row.week,
        avgScore: Math.round(row.avgScore * 100) / 100,
        respondentCount: row.respondentCount,
      })),
      monthlyTrend: catMonthlyStmt.all(...userIds, today, catId).map(row => ({
        month: row.month,
        avgScore: Math.round(row.avgScore * 100) / 100,
        respondentCount: row.respondentCount,
      })),
    };
  }

  // Response rate trend: compare last 7 days vs prior 7 days
  const totalEmployees = userIds.length;
  const dailyCounts = totalEmployees > 0
    ? db.prepare(
        `SELECT answered_at, COUNT(DISTINCT user_id) AS c
         FROM responses
         WHERE user_id IN (${placeholders})
           AND answered_at >= date(?, '-14 days')
           AND answered_at < ?
         GROUP BY answered_at`
      ).all(...userIds, today, today)
    : [];

  const rateByDate = {};
  for (const row of dailyCounts) rateByDate[row.answered_at] = row.c / totalEmployees;

  let recentSum = 0, priorSum = 0;
  for (let i = 1; i <= 7; i++) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    recentSum += rateByDate[d.toISOString().slice(0, 10)] ?? 0;
  }
  for (let i = 8; i <= 14; i++) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    priorSum += rateByDate[d.toISOString().slice(0, 10)] ?? 0;
  }
  const responseRateTrend = {
    recentPct: Math.round((recentSum / 7) * 100),
    priorPct:  Math.round((priorSum  / 7) * 100),
    delta:     Math.round(((recentSum - priorSum) / 7) * 100),
  };

  // Per-question scores (for question-level drill-down within a category)
  const questionScores = db.prepare(
    `SELECT
       q.id          AS questionId,
       q.text        AS questionText,
       q.category_id AS categoryId,
       q.sort_order  AS sortOrder,
       AVG(r.score)  AS avgScore,
       COUNT(r.id)   AS totalResponses,
       SUM(CASE WHEN r.score = 1 THEN 1 ELSE 0 END) AS score1,
       SUM(CASE WHEN r.score = 2 THEN 1 ELSE 0 END) AS score2,
       SUM(CASE WHEN r.score = 3 THEN 1 ELSE 0 END) AS score3,
       SUM(CASE WHEN r.score = 4 THEN 1 ELSE 0 END) AS score4,
       SUM(CASE WHEN r.score = 5 THEN 1 ELSE 0 END) AS score5
     FROM responses r
     JOIN questions q ON r.question_id = q.id
     WHERE r.user_id IN (${placeholders})
     GROUP BY q.id
     ORDER BY q.category_id, q.sort_order`
  ).all(...userIds).map(row => ({
    questionId: row.questionId,
    questionText: row.questionText,
    categoryId: row.categoryId,
    avgScore: Math.round(row.avgScore * 100) / 100,
    totalResponses: row.totalResponses,
    distribution: [row.score1, row.score2, row.score3, row.score4, row.score5],
  }));

  // Per-question weekly trends (last 84 days) — used to show ↑/↓ on question cards
  const qTrendRows = db.prepare(
    `SELECT r.question_id AS questionId,
            strftime('%Y-W%W', r.answered_at) AS week,
            AVG(r.score) AS avgScore
     FROM responses r
     WHERE r.user_id IN (${placeholders})
       AND r.answered_at >= date(?, '-84 days')
     GROUP BY r.question_id, week
     ORDER BY r.question_id, week`
  ).all(...userIds, today);

  const questionTrends = {};
  for (const row of qTrendRows) {
    if (!questionTrends[row.questionId]) questionTrends[row.questionId] = [];
    questionTrends[row.questionId].push({ week: row.week, avgScore: Math.round(row.avgScore * 100) / 100 });
  }

  return {
    today,
    totalEmployees: userIds.length,
    todayResponseRate: { responded: todayResponded.c, total: userIds.length },
    responseRateTrend,
    categoryScores,
    weeklyTrend,
    monthlyTrend,
    categoryTrends,
    questionScores,
    questionTrends,
  };
}

// GET /api/dashboard/manager
// Returns data for the authenticated team_manager's team employees
router.get('/manager', authenticate, requireRole('team_manager'), (req, res) => {
  const today = getEffectiveDate();
  const teamId = req.user.teamId;

  const employees = db.prepare(
    "SELECT id FROM users WHERE team_id = ? AND role = 'employee'"
  ).all(teamId);
  const userIds = employees.map(e => e.id);

  res.json(buildDashboardData(userIds, today));
});

// GET /api/dashboard/senior?team=all|1|2
router.get('/senior', authenticate, requireRole('senior_manager'), (req, res) => {
  const today = getEffectiveDate();
  const { team } = req.query;

  let employees;
  if (!team || team === 'all') {
    employees = db.prepare("SELECT id FROM users WHERE role = 'employee'").all();
  } else {
    const teamId = parseInt(team, 10);
    if (isNaN(teamId)) return res.status(400).json({ error: 'Invalid team parameter' });
    employees = db.prepare("SELECT id FROM users WHERE role = 'employee' AND team_id = ?").all(teamId);
  }

  const userIds = employees.map(e => e.id);
  res.json(buildDashboardData(userIds, today));
});

// GET /api/dashboard/teams — list teams for senior toggle
router.get('/teams', authenticate, requireRole('senior_manager'), (req, res) => {
  const teams = db.prepare('SELECT id, name FROM teams ORDER BY id').all();
  res.json({ teams });
});

// GET /api/dashboard/teams-summary — per-team aggregate scores for hierarchy view
router.get('/teams-summary', authenticate, requireRole('senior_manager'), (req, res) => {
  const today = getEffectiveDate();
  const teams = db.prepare('SELECT id, name FROM teams ORDER BY id').all();

  const result = teams.map(team => {
    const employees = db.prepare("SELECT id FROM users WHERE team_id = ? AND role = 'employee'").all(team.id);
    const userIds = employees.map(e => e.id);

    if (userIds.length === 0) {
      return { id: team.id, name: team.name, avgScore: null, totalEmployees: 0, responseRate: { responded: 0, total: 0 } };
    }

    const placeholders = userIds.map(() => '?').join(',');

    const scoreRow = db.prepare(
      `SELECT AVG(r.score) AS avgScore FROM responses r WHERE r.user_id IN (${placeholders})`
    ).get(...userIds);

    const todayRow = db.prepare(
      `SELECT COUNT(DISTINCT user_id) AS c FROM responses WHERE user_id IN (${placeholders}) AND answered_at = ?`
    ).get(...userIds, today);

    return {
      id: team.id,
      name: team.name,
      avgScore: scoreRow.avgScore != null ? Math.round(scoreRow.avgScore * 100) / 100 : null,
      totalEmployees: userIds.length,
      responseRate: { responded: todayRow.c, total: userIds.length },
    };
  });

  res.json({ teams: result, today });
});

module.exports = router;
