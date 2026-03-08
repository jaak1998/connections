require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

// ─── Schema ───────────────────────────────────────────────────────────────────

db.exec(`
  DROP TABLE IF EXISTS responses;
  DROP TABLE IF EXISTS demo_state;
  DROP TABLE IF EXISTS questions;
  DROP TABLE IF EXISTS question_categories;
  DROP TABLE IF EXISTS users;
  DROP TABLE IF EXISTS teams;

  CREATE TABLE teams (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    manager_id INTEGER
  );

  CREATE TABLE users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name          TEXT NOT NULL,
    role          TEXT NOT NULL CHECK(role IN ('employee','team_manager','senior_manager')),
    job_title     TEXT NOT NULL DEFAULT '',
    team_id       INTEGER REFERENCES teams(id),
    is_demo       INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE question_categories (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  );

  CREATE TABLE questions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL REFERENCES question_categories(id),
    text        TEXT NOT NULL,
    sort_order  INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE responses (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    question_id INTEGER NOT NULL REFERENCES questions(id),
    score       INTEGER NOT NULL CHECK(score BETWEEN 1 AND 5),
    answered_at TEXT NOT NULL,
    UNIQUE(user_id, question_id, answered_at)
  );

  CREATE TABLE demo_state (
    id          INTEGER PRIMARY KEY CHECK(id = 1),
    date_offset INTEGER NOT NULL DEFAULT 0
  );

  INSERT INTO demo_state VALUES (1, 0);
`);

console.log('Schema created.');

// ─── Categories & Questions ──────────────────────────────────────────────────

const categories = [
  {
    name: 'Manager Support',
    questions: [
      'My manager provides the support I need to do my job effectively.',
      'My manager gives me useful feedback that helps me grow.',
      'I feel comfortable raising concerns with my manager.',
      'My manager recognises my contributions appropriately.',
    ],
  },
  {
    name: 'Training & Development',
    questions: [
      'I have access to the training I need to perform my role well.',
      'My organisation invests in my professional development.',
      'I have opportunities to learn new skills in my current role.',
      'I can see a clear path for career progression here.',
    ],
  },
  {
    name: 'Company Values & Culture',
    questions: [
      "I understand and connect with the company's mission and values.",
      'Our company culture makes me feel included and valued.',
      'Leadership demonstrates the values they expect from employees.',
      'I am proud to work for this organisation.',
    ],
  },
  {
    name: 'Role Clarity',
    questions: [
      'I have a clear understanding of what is expected of me in my role.',
      'My goals and objectives are clearly defined.',
      "I know how my work contributes to the team's success.",
      'I have the resources and tools I need to do my job well.',
    ],
  },
  {
    name: 'Wellbeing',
    questions: [
      'I feel that my workload is manageable.',
      'I am able to maintain a healthy work-life balance.',
      'I feel my mental health and wellbeing are supported at work.',
      'I rarely feel burned out or overwhelmed by work pressure.',
    ],
  },
  {
    name: 'Team Collaboration',
    questions: [
      'My team communicates openly and effectively.',
      'I trust my teammates to do their part.',
      'We work well together to solve problems as a team.',
      'I feel a sense of belonging within my team.',
    ],
  },
];

const insertCategory = db.prepare('INSERT INTO question_categories (name) VALUES (?)');
const insertQuestion = db.prepare(
  'INSERT INTO questions (category_id, text, sort_order) VALUES (?, ?, ?)'
);

const allQuestions = []; // [{ id, categoryId, categoryName }]

for (const cat of categories) {
  const catResult = insertCategory.run(cat.name);
  const catId = catResult.lastInsertRowid;
  cat.questions.forEach((text, i) => {
    const qResult = insertQuestion.run(catId, text, i + 1);
    allQuestions.push({ id: qResult.lastInsertRowid, categoryId: catId, categoryName: cat.name });
  });
}

console.log(`Inserted ${allQuestions.length} questions across ${categories.length} categories.`);

// ─── Score Profiles ───────────────────────────────────────────────────────────
//
// Layout: [min, max, trend]  (one entry per category, same order as above)
//
// Trend direction (applied as: rawScore += trend * daysBack):
//   Positive trend → scores were HIGHER in the past → metric is DECLINING over time
//   Negative trend → scores were LOWER in the past  → metric is IMPROVING over time
//
// With 180 days of history, a trend of ±0.010 shifts scores by ±1.8 pts end-to-end.
//
// ── Corporate Finance ──────────────────────────────────────────────────────────
//   Story: Prestigious, high-performance culture. Excellent management and teamwork.
//   Structural gap in L&D ("you learn on the job"). Wellbeing quietly declining
//   as deal flow intensifies — a slow burn that leadership hasn't yet acknowledged.
//
const cfProfile = [
  [3.8, 5.0,  0.000],  // Manager Support    — strong, consistent sponsorship
  [1.8, 3.0,  0.003],  // Training & Dev     — chronic gap, slowly worsening
  [3.5, 4.5,  0.000],  // Values & Culture   — strong firm identity
  [3.8, 5.0,  0.000],  // Role Clarity       — very clear expectations
  [2.5, 3.8,  0.008],  // Wellbeing          — declining as workload rises ⚠
  [4.0, 5.0,  0.000],  // Team Collaboration — excellent dynamic
];

// ── Disputes & Litigation ──────────────────────────────────────────────────────
//   Story: Adversarial, high-stakes litigation culture. Advocacy training is solid.
//   Wellbeing has been in free fall for six months — a crisis that needs immediate
//   intervention. The team pulls together under pressure (a rare bright spot).
//
const dlProfile = [
  [2.5, 3.8,  0.000],  // Manager Support    — patchy; inconsistent leadership
  [3.0, 4.2,  0.000],  // Training & Dev     — solid advocacy / CPD programme
  [3.0, 4.0,  0.000],  // Values & Culture   — mixed; purpose unclear
  [3.5, 4.5,  0.000],  // Role Clarity       — litigation roles well-defined
  [1.2, 2.5,  0.012],  // Wellbeing          — CRISIS: burnout in free fall ⚠⚠
  [3.2, 4.5,  0.000],  // Team Collaboration — pull together under pressure
];

// ── Employment & HR ────────────────────────────────────────────────────────────
//   Story: The model practice group. Thoughtful leadership, genuine investment in
//   people, and a culture that genuinely lives the firm's values. Training has been
//   improving steadily — a benchmark for other groups.
//
const ehProfile = [
  [4.2, 5.0,  0.000],  // Manager Support    — outstanding; gold standard
  [3.8, 5.0, -0.004],  // Training & Dev     — actively improving year-on-year
  [4.2, 5.0,  0.000],  // Values & Culture   — genuinely lives the values
  [4.0, 5.0,  0.000],  // Role Clarity       — everyone knows what good looks like
  [4.0, 5.0,  0.000],  // Wellbeing          — best in firm; sustainable workloads
  [4.2, 5.0,  0.000],  // Team Collaboration — outstanding cohesion
];

// ── Real Estate ────────────────────────────────────────────────────────────────
//   Story: Fast-growing practice that has outpaced its support infrastructure.
//   Role clarity has been deteriorating as the team expands without proper
//   onboarding; training investment has not kept pace with headcount growth.
//
const reProfile = [
  [3.0, 4.2,  0.000],  // Manager Support    — decent but inconsistent
  [1.5, 3.0,  0.005],  // Training & Dev     — falling behind; under-resourced ⚠
  [3.0, 4.0,  0.000],  // Values & Culture   — okay; somewhat transactional
  [2.0, 3.2,  0.006],  // Role Clarity       — growing pains; worsening ⚠
  [2.8, 4.0,  0.000],  // Wellbeing          — moderate; manageable for now
  [3.5, 4.5,  0.000],  // Team Collaboration — decent solidarity
];

// ─── Users ────────────────────────────────────────────────────────────────────

const DEMO_PASS = bcrypt.hashSync('demo123', 10);
const EMP_PASS  = bcrypt.hashSync('emp123', 10);

const insertTeam = db.prepare('INSERT INTO teams (name) VALUES (?)');
const insertUser = db.prepare(
  'INSERT INTO users (username, password_hash, name, role, job_title, team_id, is_demo) VALUES (?, ?, ?, ?, ?, ?, ?)'
);
const updateTeamManager = db.prepare('UPDATE teams SET manager_id = ? WHERE id = ?');

// ─── Firm-level senior managers ──────────────────────────────────────────────
//   Hierarchy: Managing Partner > Senior Partner
//   (senior_manager role — can view all practice groups)

insertUser.run('demo.senior',     DEMO_PASS, 'Sarah Chen',      'senior_manager', 'Managing Partner', null, 1);
insertUser.run('senior.partner',  EMP_PASS,  'Oliver Hamilton', 'senior_manager', 'Senior Partner',   null, 0);

// ─── Practice group definitions ──────────────────────────────────────────────
//
// Hierarchy within each group (top → bottom):
//   Equity Partner (team_manager)
//   Salaried Partner
//   Counsel / Legal Director
//   Senior Associate
//   Associate
//   NQ Solicitor
//   Trainee Solicitor
//
// Headcount deliberately skews junior-heavy to reflect real law firm pyramids.
//
const teamDefs = [
  {
    name: 'Corporate Finance',
    profile: cfProfile,
    responseRate: 0.88,      // high engagement
    todaySkipIndices: new Set([2, 14]),
    manager: { username: 'demo.manager',  name: 'James Patel',   jobTitle: 'Equity Partner', isDemo: 1 },
    employees: [
      // Trainee Solicitors (5) ─────────────────────────────────────
      { username: 'demo.employee', name: 'Alex Morgan',       jobTitle: 'Trainee Solicitor', isDemo: 1 },
      { username: 'cf.trainee1',   name: 'Chloe Thompson',    jobTitle: 'Trainee Solicitor', isDemo: 0 },
      { username: 'cf.trainee2',   name: 'Ravi Kapoor',       jobTitle: 'Trainee Solicitor', isDemo: 0 },
      { username: 'cf.trainee3',   name: 'Mei Lin',           jobTitle: 'Trainee Solicitor', isDemo: 0 },
      { username: 'cf.trainee4',   name: 'Thomas Hughes',     jobTitle: 'Trainee Solicitor', isDemo: 0 },
      // NQ Solicitors (4) ──────────────────────────────────────────
      { username: 'cf.nq1',        name: 'Jessica Park',      jobTitle: 'NQ Solicitor',      isDemo: 0 },
      { username: 'cf.nq2',        name: "Daniel O'Sullivan", jobTitle: 'NQ Solicitor',      isDemo: 0 },
      { username: 'cf.nq3',        name: 'Amara Osei',        jobTitle: 'NQ Solicitor',      isDemo: 0 },
      { username: 'cf.nq4',        name: 'Lucas Fernandez',   jobTitle: 'NQ Solicitor',      isDemo: 0 },
      // Associates (4) ─────────────────────────────────────────────
      { username: 'cf.assoc1',     name: 'Natasha Kovacs',    jobTitle: 'Associate',         isDemo: 0 },
      { username: 'cf.assoc2',     name: 'Ben Walsh',         jobTitle: 'Associate',         isDemo: 0 },
      { username: 'cf.assoc3',     name: 'Priya Menon',       jobTitle: 'Associate',         isDemo: 0 },
      { username: 'cf.assoc4',     name: 'Jake Morrison',     jobTitle: 'Associate',         isDemo: 0 },
      // Senior Associates (3) ──────────────────────────────────────
      { username: 'cf.sassoc1',    name: 'Emily Thornton',    jobTitle: 'Senior Associate',  isDemo: 0 },
      { username: 'cf.sassoc2',    name: 'Hassan Al-Rashid',  jobTitle: 'Senior Associate',  isDemo: 0 },
      { username: 'cf.sassoc3',    name: 'Victoria Lamb',     jobTitle: 'Senior Associate',  isDemo: 0 },
      // Counsel (1) ────────────────────────────────────────────────
      { username: 'cf.counsel',    name: 'Christopher Blake', jobTitle: 'Counsel',           isDemo: 0 },
      // Salaried Partner (1) ───────────────────────────────────────
      { username: 'cf.spart',      name: 'Sarah Watkins',     jobTitle: 'Salaried Partner',  isDemo: 0 },
    ],
  },
  {
    name: 'Disputes & Litigation',
    profile: dlProfile,
    responseRate: 0.75,      // lower engagement — burnout suppresses participation
    todaySkipIndices: new Set([1, 5, 8, 12]),
    manager: { username: 'manager.disputes',   name: 'Ava Rodriguez',  jobTitle: 'Equity Partner', isDemo: 0 },
    employees: [
      // Trainee Solicitors (4)
      { username: 'dl.trainee1',   name: 'Zara Ahmed',        jobTitle: 'Trainee Solicitor', isDemo: 0 },
      { username: 'dl.trainee2',   name: 'Connor Murphy',     jobTitle: 'Trainee Solicitor', isDemo: 0 },
      { username: 'dl.trainee3',   name: 'Yuki Nakamura',     jobTitle: 'Trainee Solicitor', isDemo: 0 },
      { username: 'dl.trainee4',   name: 'Sophie Laurent',    jobTitle: 'Trainee Solicitor', isDemo: 0 },
      // NQ Solicitors (3)
      { username: 'dl.nq1',        name: 'Owen Davies',       jobTitle: 'NQ Solicitor',      isDemo: 0 },
      { username: 'dl.nq2',        name: 'Fatima Hassan',     jobTitle: 'NQ Solicitor',      isDemo: 0 },
      { username: 'dl.nq3',        name: 'Carlos Rivera',     jobTitle: 'NQ Solicitor',      isDemo: 0 },
      // Associates (3)
      { username: 'dl.assoc1',     name: 'Isabella Ross',     jobTitle: 'Associate',         isDemo: 0 },
      { username: 'dl.assoc2',     name: 'Marcus Lee',        jobTitle: 'Associate',         isDemo: 0 },
      { username: 'dl.assoc3',     name: 'Aisha Patel',       jobTitle: 'Associate',         isDemo: 0 },
      // Senior Associates (2)
      { username: 'dl.sassoc1',    name: "James O'Brien",     jobTitle: 'Senior Associate',  isDemo: 0 },
      { username: 'dl.sassoc2',    name: 'Rachel Singh',      jobTitle: 'Senior Associate',  isDemo: 0 },
      // Counsel (1)
      { username: 'dl.counsel',    name: 'David Nowak',       jobTitle: 'Counsel',           isDemo: 0 },
      // Salaried Partner (1)
      { username: 'dl.spart',      name: 'Emma Richardson',   jobTitle: 'Salaried Partner',  isDemo: 0 },
    ],
  },
  {
    name: 'Employment & HR',
    profile: ehProfile,
    responseRate: 0.91,      // highest — strong engagement culture
    todaySkipIndices: new Set([]),
    manager: { username: 'manager.employment', name: 'Marcus Chen',    jobTitle: 'Equity Partner', isDemo: 0 },
    employees: [
      // Trainee Solicitors (3)
      { username: 'eh.trainee1',   name: 'Noah Williams',     jobTitle: 'Trainee Solicitor', isDemo: 0 },
      { username: 'eh.trainee2',   name: 'Lily Zhang',        jobTitle: 'Trainee Solicitor', isDemo: 0 },
      { username: 'eh.trainee3',   name: 'Adam Kowalski',     jobTitle: 'Trainee Solicitor', isDemo: 0 },
      // NQ Solicitors (2)
      { username: 'eh.nq1',        name: 'Hannah Schmidt',    jobTitle: 'NQ Solicitor',      isDemo: 0 },
      { username: 'eh.nq2',        name: 'Tom Okafor',        jobTitle: 'NQ Solicitor',      isDemo: 0 },
      // Associates (2)
      { username: 'eh.assoc1',     name: 'Claire Dubois',     jobTitle: 'Associate',         isDemo: 0 },
      { username: 'eh.assoc2',     name: 'Ryan Murphy',       jobTitle: 'Associate',         isDemo: 0 },
      // Senior Associates (2)
      { username: 'eh.sassoc1',    name: 'Leila Nazari',      jobTitle: 'Senior Associate',  isDemo: 0 },
      { username: 'eh.sassoc2',    name: "Patrick O'Connor",  jobTitle: 'Senior Associate',  isDemo: 0 },
      // Counsel (1)
      { username: 'eh.counsel',    name: 'Isabel Rodrigues',  jobTitle: 'Counsel',           isDemo: 0 },
      // Salaried Partner (1)
      { username: 'eh.spart',      name: 'James Whitfield',   jobTitle: 'Salaried Partner',  isDemo: 0 },
    ],
  },
  {
    name: 'Real Estate',
    profile: reProfile,
    responseRate: 0.80,      // moderate engagement
    todaySkipIndices: new Set([0, 7]),
    manager: { username: 'manager.realestate', name: 'Priya Sharma',   jobTitle: 'Equity Partner', isDemo: 0 },
    employees: [
      // Trainee Solicitors (3)
      { username: 're.trainee1',   name: 'Olivia Barrett',    jobTitle: 'Trainee Solicitor', isDemo: 0 },
      { username: 're.trainee2',   name: 'Ethan Frost',       jobTitle: 'Trainee Solicitor', isDemo: 0 },
      { username: 're.trainee3',   name: 'Sophie Mueller',    jobTitle: 'Trainee Solicitor', isDemo: 0 },
      // NQ Solicitors (2)
      { username: 're.nq1',        name: 'Jack Harrison',     jobTitle: 'NQ Solicitor',      isDemo: 0 },
      { username: 're.nq2',        name: 'Amy Zhang',         jobTitle: 'NQ Solicitor',      isDemo: 0 },
      // Associates (2)
      { username: 're.assoc1',     name: 'Luke Anderson',     jobTitle: 'Associate',         isDemo: 0 },
      { username: 're.assoc2',     name: 'Kate Wilson',       jobTitle: 'Associate',         isDemo: 0 },
      // Senior Associates (2)
      { username: 're.sassoc1',    name: 'Richard Taylor',    jobTitle: 'Senior Associate',  isDemo: 0 },
      { username: 're.sassoc2',    name: 'Monica Vasquez',    jobTitle: 'Senior Associate',  isDemo: 0 },
      // Counsel (1)
      { username: 're.counsel',    name: 'Paul Chambers',     jobTitle: 'Counsel',           isDemo: 0 },
      // Salaried Partner (1)
      { username: 're.spart',      name: 'Jennifer Holt',     jobTitle: 'Salaried Partner',  isDemo: 0 },
    ],
  },
];

// ─── Create teams and users ───────────────────────────────────────────────────

const seededTeams = []; // [{ teamId, teamName, managerId, employeeIds, profile, responseRate, todaySkipIndices }]

for (const def of teamDefs) {
  const teamId = insertTeam.run(def.name).lastInsertRowid;

  const managerId = insertUser.run(
    def.manager.username,
    def.manager.isDemo ? DEMO_PASS : EMP_PASS,
    def.manager.name,
    'team_manager',
    def.manager.jobTitle,
    teamId,
    def.manager.isDemo
  ).lastInsertRowid;

  updateTeamManager.run(managerId, teamId);

  const employeeIds = def.employees.map(emp =>
    insertUser.run(
      emp.username,
      emp.isDemo ? DEMO_PASS : EMP_PASS,
      emp.name,
      'employee',
      emp.jobTitle,
      teamId,
      emp.isDemo
    ).lastInsertRowid
  );

  seededTeams.push({
    teamId,
    teamName: def.name,
    managerId,
    employeeIds,
    profile: def.profile,
    responseRate: def.responseRate,
    todaySkipIndices: def.todaySkipIndices,
  });
}

// demo.employee is always the first employee of Corporate Finance (index 0)
const demoEmpId = seededTeams[0].employeeIds[0];

const totalEmployees = teamDefs.reduce((sum, t) => sum + t.employees.length, 0);
console.log(`Created 4 practice groups: ${totalEmployees} employees + 4 Equity Partners + 1 Managing Partner + 1 Senior Partner.`);

// ─── Deterministic RNG ───────────────────────────────────────────────────────

function seededRandom(seed) {
  // Mulberry32
  let s = seed >>> 0;
  s += 0x6d2b79f5;
  s  = Math.imul(s ^ (s >>> 15), s | 1);
  s ^= s + Math.imul(s ^ (s >>> 7), s | 61);
  return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
}

// Per-user personality offset so individuals genuinely differ within a team
function userSentiment(userId) {
  return (seededRandom(userId * 7919) - 0.5) * 1.2;
}

function generateScore(userId, questionId, daysBack, profile, categoryIndex) {
  const seed = userId * 10000 + daysBack * 100 + questionId;
  const r = seededRandom(seed);
  const [min, max, trend] = profile[categoryIndex];
  const trendOffset = trend * daysBack;        // positive trend = was higher historically
  const sentiment   = userSentiment(userId) * 0.4;
  const rawScore    = min + r * (max - min) + trendOffset + sentiment;
  return Math.max(1, Math.min(5, Math.round(rawScore)));
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

function dateNDaysBack(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function dayOfYear(dateStr) {
  const d     = new Date(dateStr);
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d - start) / 86400000);
}

// ─── Seed responses ──────────────────────────────────────────────────────────

const HISTORY_DAYS = 180; // 6 months

const insertResponse = db.prepare(
  'INSERT OR IGNORE INTO responses (user_id, question_id, score, answered_at) VALUES (?, ?, ?, ?)'
);

const seedAll = db.transaction(() => {
  let totalResponses = 0;

  // ── Historical responses (daysBack = 1 … HISTORY_DAYS) ──────────────────
  for (const team of seededTeams) {
    for (const uid of team.employeeIds) {
      if (uid === demoEmpId) continue; // handled separately below

      for (let daysBack = 1; daysBack <= HISTORY_DAYS; daysBack++) {
        const respondSeed = uid * 100000 + daysBack * 7;
        if (seededRandom(respondSeed) > team.responseRate) continue;

        const dateStr  = dateNDaysBack(daysBack);
        const q        = allQuestions[(dayOfYear(dateStr) + uid) % allQuestions.length];
        const score    = generateScore(uid, q.id, daysBack, team.profile, q.categoryId - 1);
        insertResponse.run(uid, q.id, score, dateStr);
        totalResponses++;
      }
    }
  }

  // ── Today's responses ─────────────────────────────────────────────────────
  const today  = dateNDaysBack(0);
  const todayDoy = dayOfYear(today);

  for (const team of seededTeams) {
    for (let i = 0; i < team.employeeIds.length; i++) {
      const uid = team.employeeIds[i];
      if (uid === demoEmpId) continue;                  // left blank for live demo
      if (team.todaySkipIndices.has(i)) continue;       // simulate partial response today

      const todayQ = allQuestions[(todayDoy + uid) % allQuestions.length];
      const score = generateScore(uid, todayQ.id, 0, team.profile, todayQ.categoryId - 1);
      insertResponse.run(uid, todayQ.id, score, today);
      totalResponses++;
    }
  }

  // ── demo.employee — exactly 150 of 180 historical days ───────────────────
  // Deterministic Fisher-Yates shuffle; last 30 positions become the "skipped" days
  const demoAllDays = Array.from({ length: HISTORY_DAYS }, (_, i) => i + 1);
  for (let i = demoAllDays.length - 1; i > 0; i--) {
    const seed = demoEmpId * 999 + i * 37;
    const j    = Math.floor(seededRandom(seed) * (i + 1));
    [demoAllDays[i], demoAllDays[j]] = [demoAllDays[j], demoAllDays[i]];
  }
  const demoSkipped = new Set(demoAllDays.slice(150)); // 30 days skipped = 83% rate

  for (let daysBack = 1; daysBack <= HISTORY_DAYS; daysBack++) {
    if (demoSkipped.has(daysBack)) continue;
    const dateStr = dateNDaysBack(daysBack);
    const q       = allQuestions[(dayOfYear(dateStr) + demoEmpId) % allQuestions.length];
    const score   = generateScore(demoEmpId, q.id, daysBack, cfProfile, q.categoryId - 1);
    insertResponse.run(demoEmpId, q.id, score, dateStr);
    totalResponses++;
  }

  return totalResponses;
});

const total = seedAll();
console.log(`Seeded ${total} total responses across ${HISTORY_DAYS} days.`);

// ─── Verification ─────────────────────────────────────────────────────────────

for (const team of seededTeams) {
  const count = db.prepare(
    'SELECT COUNT(*) AS c FROM responses r JOIN users u ON r.user_id = u.id WHERE u.team_id = ?'
  ).get(team.teamId);
  console.log(`  ${team.teamName}: ${count.c} responses`);
}

const demoEmpDays = db.prepare(
  'SELECT COUNT(DISTINCT answered_at) AS c FROM responses WHERE user_id = ?'
).get(demoEmpId);
console.log(`Demo employee distinct days answered: ${demoEmpDays.c} (expected 150)`);
console.log('Seed complete!');
