# Connections – Employee Engagement Pulse

A full-stack daily pulse-check application. Employees answer one question per day; managers see aggregated team metrics.

## Tech Stack
- **Frontend**: React 18 + Vite + Tailwind CSS 3 + Recharts + react-router-dom
- **Backend**: Node.js + Express + better-sqlite3
- **Auth**: JWT (jsonwebtoken + bcryptjs)

## Quick Start

```bash
# 1. Install all dependencies
npm run install:all

# 2. Seed the database (creates SQLite DB + 30 days of historical data)
npm run seed

# 3. Run both servers concurrently
npm run dev
```

App: http://localhost:5173
API: http://localhost:3001

## Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Employee | demo.employee | demo123 |
| Team Manager | demo.manager | demo123 |
| Senior Manager | demo.senior | demo123 |

## Demo Features

- **Employee flow**: up to 5 questions in demo mode
- **Ctrl+D**: opens Demo Controls panel on any page
  - Reset demo.employee's answers for today
  - Advance the effective date by 1 day
- **Senior Dashboard**: Team toggle shows Team B's notably lower Training & Wellbeing scores

## Project Structure

```
connections/
├── client/          # React + Vite frontend
└── server/          # Express + SQLite backend
    ├── routes/      # API route handlers
    ├── middleware/  # JWT auth
    ├── db.js        # better-sqlite3 singleton
    └── seed.js      # Schema + seed data
```
