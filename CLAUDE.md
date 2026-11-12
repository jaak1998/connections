# Connections

A daily pulse-check app for a (fictional) law firm. Employees answer short questions each day; partners see aggregated scores, trends and insights for their practice group, and the Managing Partner sees the whole firm with an org-hierarchy drill-down.

## Stack
- **Frontend** (`client/`): React 18, Vite 5, Tailwind CSS 3, Recharts, react-router-dom. Dev server on port 5173, proxies `/api` to 3001.
- **Backend** (`server/`): Node.js, Express, better-sqlite3 v12. Port 3001 (`process.env.PORT || 3001`).
- **Auth**: JWT (jsonwebtoken + bcryptjs), 8h expiry.

## Setup on a fresh machine
1. Node.js 20+ (Node 24 works; it needs better-sqlite3 v12+, older versions fail to compile).
2. `npm run install:all` to install root, server and client deps.
3. Create `server/.env` (gitignored) with `JWT_SECRET=<any long random string>`. There is **no fallback secret**: without this file, login fails.
4. `npm run seed` to (re)create `server/database.sqlite` with 180 days of data ending today. This drops and recreates every table.
5. `npm run dev` starts both servers with concurrently. Open http://localhost:5173.

In the Claude desktop app, `.claude/launch.json` defines separate `api` (3001) and `client` (5173) preview servers. Start `api` first, then `client`. Don't run `npm run dev` through the preview tool: it sets `PORT=5173`, so Express then fights Vite for that port.

## Demo accounts
| Username | Password | Who | Role |
|---|---|---|---|
| demo.employee | demo123 | Alex Morgan, Trainee Solicitor, Corporate Finance | employee (is_demo=1) |
| demo.manager | demo123 | James Patel, Equity Partner, Corporate Finance | team_manager (is_demo=1) |
| demo.senior | demo123 | Sarah Chen, Managing Partner | senior_manager (is_demo=1) |
| senior.partner | emp123 | Oliver Hamilton, Senior Partner | senior_manager |
| manager.disputes | emp123 | Ava Rodriguez, Equity Partner, Disputes & Litigation | team_manager |
| manager.employment | emp123 | Marcus Chen, Equity Partner, Employment & HR | team_manager |
| manager.realestate | emp123 | Priya Sharma, Equity Partner, Real Estate | team_manager |

All other seeded employees use `emp123` (usernames like `cf.trainee1`, `dl.nq1`; see `server/seed.js`).

## Law-firm hierarchy
The `users.job_title` column holds the firm title; `users.role` is the system role:
- `senior_manager`: Managing Partner, Senior Partner
- `team_manager`: Equity Partner (one per practice group)
- `employee`: Salaried Partner, Counsel, Senior Associate, Associate, NQ Solicitor, Trainee Solicitor

## Seed data storylines (practice groups = teams)
- **Corporate Finance**: 18 employees, ~88% response rate. Training gap and declining Wellbeing.
- **Disputes & Litigation**: 14 employees, ~75%. Wellbeing crisis, in free fall over 6 months.
- **Employment & HR**: 11 employees, ~91%. Model team with the best scores in every category.
- **Real Estate**: 11 employees, ~80%. Role Clarity and Training deteriorating.

Expected seed output: 24 questions (6 categories × 4), 8,198 responses over 180 days, and demo.employee answered on exactly 150 distinct days. The README still says "30 days", which is out of date.

## Architecture notes
- better-sqlite3 is **synchronous**, so don't use async/await for DB calls.
- **Demo date offset**: `demo_state.date_offset` shifts the "effective today" for every query (questions, dashboard, demo routes). Ctrl+D opens Demo Controls, which can reset demo.employee's answers and advance the day.
- **Question rotation**: regular employees get 1 question/day at `(dayOfYear + userId) % 24`, so different employees cover different categories on the same day. demo.employee gets 5 questions/day, one from each of Team Collaboration, Manager Support, Company Values & Culture, Training & Development and Role Clarity.
- Trend arrows come from `computeTrendDir` on the client (up/down/neutral from weekly series).
- Schema: `teams`, `users`, `question_categories`, `questions`, `responses`, `demo_state` (all in `server/seed.js`).

## Deployment
Deployed on Railway via the `Dockerfile` (node:20-slim). The container re-seeds on every start (`node server/seed.js && node server/index.js`), and Express always serves the built React app from `client/dist`. `JWT_SECRET` must be set in Railway's environment variables.
