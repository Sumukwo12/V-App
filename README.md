# 🗳️ Pollify — Full-Stack Voting Platform

A complete voting platform with user accounts, poll creation, access-code-based voter entry, real-time results, and SQLite persistence.

```
pollify/
  backend/
    db/
      database.js     ← SQLite schema (users, polls, options, votes)
    middleware/
      auth.js         ← JWT verification
    routes/
      auth.js         ← Register & Login
      polls.js        ← Poll CRUD (protected)
      voter.js        ← Join, vote, results (public)
    server.js         ← Express entry point
    package.json

  frontend/
    public/
      index.html
    src/
      context/
        AuthContext.js  ← Global auth state + localStorage
      pages/
        Register.js     ← Sign up
        Login.js        ← Sign in
        Dashboard.js    ← Manage your polls
        CreatePoll.js   ← Create a new poll
        PollDetail.js   ← Live results (owner view)
        JoinPoll.js     ← Voter: enter code → vote → results
      components/
        UI.js           ← Spinner, Alert, Badge, ResultBar
      App.js            ← React Router + route guards
      App.css           ← All styles
      api.js            ← Centralized API calls
      index.js          ← Entry point
    package.json

  README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** v16 or higher → https://nodejs.org
- Two terminal windows

---

### Step 1 — Start the Backend

```bash
cd pollify/backend
npm install
npm start
```

You should see:
```
 Database ready: /path/to/pollify.db
  Pollify API running at http://localhost:5000
```

The SQLite database file (`pollify.db`) is created automatically on first run.

---

### Step 2 — Start the Frontend

Open a **second terminal**:

```bash
cd pollify/frontend
npm install
npm start
```

Your browser opens at **http://localhost:3000**

---

## User Flow

### Poll Creator
1. Go to `/register` → create an account
2. Log in at `/login`
3. Click **"Create Poll"** → fill in title, options, and a voter password
4. System generates a unique **Access Code** (e.g. `VOTE-A3X9KL`)
5. Share the **Access Code** + **Voter Password** with your voters
6. Watch live results on the Poll Detail page (auto-refreshes every 5s)
7. Open/close the poll at any time

### Voter
1. Go to `/join` (no account needed)
2. Enter the **Access Code** and **Voter Password**
3. Select an option and click **Submit Vote**
4. See the live results instantly

---

## API Reference

### Auth
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{ name, email, password }` | Create account |
| POST | `/api/auth/login` | `{ email, password }` | Sign in, get JWT |

### Polls (requires `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/polls` | List your polls |
| POST | `/api/polls` | Create a poll |
| GET | `/api/polls/:id` | Poll detail + results |
| PATCH | `/api/polls/:id/toggle` | Open/close poll |
| DELETE | `/api/polls/:id` | Delete poll |

### Voter (public)
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/voter/join` | `{ access_code, password }` | Validate & enter poll |
| POST | `/api/voter/vote` | `{ poll_id, option_id, voter_token }` | Cast vote |
| GET | `/api/voter/results/:code` | — | Fetch results by code |

---

## Database Schema

```sql
users     (id, name, email, password, created_at)
polls     (id, owner_id, title, description, access_code, access_pass,
           is_active, created_at, closes_at)
options   (id, poll_id, label, position)
votes     (id, poll_id, option_id, voter_token, voted_at)
```

- Votes are stored permanently in SQLite (`pollify.db`)
- Results survive server restarts
- Each voter gets a `voter_token` (random ID stored in their browser session) to prevent double-voting

---

##  Concepts You'll Learn

| Concept | Where |
|---------|-------|
| JWT authentication | `backend/routes/auth.js`, `middleware/auth.js` |
| Password hashing with bcrypt | `routes/auth.js`, `routes/polls.js` |
| SQLite with better-sqlite3 | `db/database.js` |
| Express routing & middleware | `server.js`, `routes/` |
| React Context API | `context/AuthContext.js` |
| React Router v6 + route guards | `App.js` |
| `useEffect` for data fetching | `Dashboard.js`, `PollDetail.js` |
| localStorage for session persistence | `AuthContext.js` |
| Polling / auto-refresh | `PollDetail.js` (setInterval) |
| Anonymous voter tokens | `routes/voter.js` |

---

##  Security Notes

- Passwords are hashed with **bcrypt** (cost factor 12)
- Voter passwords are also hashed — never stored in plaintext
- JWTs expire after **7 days**
- The JWT secret should be set via `JWT_SECRET` environment variable in production
- Voter tokens prevent double-voting within a session

---

##  Ideas to Extend

- Add email verification on registration
- Add a timer that auto-closes polls at `closes_at`
- Allow voters to see results before voting (configurable by creator)
- Export results as CSV
- Add charts (e.g. recharts pie chart)
- Deploy backend to Railway, frontend to Vercel
