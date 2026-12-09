# NexQuery

🚀 Live Demo: https://nexquery-alpha.vercel.app

**Ask your database a question in plain English. Get a safe SQL query and results back.**

NexQuery is a full-stack AI analytics workspace. It turns natural-language questions into read-only MySQL queries, validates every query before execution, and stores a searchable history of what ran.

> Demo database name: `querycraft_demo` (kept for continuity). Product name: **NexQuery**.

---

## Features

- **Natural language → SQL** using Google Gemini
- **Multi-layer SQL safety**: single-statement-only parsing, table allowlist, database allowlist, denied functions, automatic row limit, execution timeout
- **Live schema introspection** from `INFORMATION_SCHEMA` with 5-minute caching
- **Schema Explorer** page with tables, columns, keys, relationships, and search
- **Query history**: pagination, search, detail modal, rerun, copy SQL, CSV export, delete
- **Dashboard stats**: totals, success rate, average execution time, last 7 days
- **JWT authentication** with protected routes and automatic 401 handling
- **Request validation** with Zod and rate limiting on auth/query endpoints
- **Responsive dark UI** built with React, Tailwind CSS, and Lucide icons, using a Linear-inspired design system
- **Tests and CI** for backend (Vitest + Supertest) and frontend (Vitest + Testing Library)

---

## Architecture

```
React (Vite) ──HTTPS/JWT──> Express API
                              │
                 ┌────────────┼─────────────┐
                 │            │             │
              Gemini       MySQL         MongoDB
           (NL -> SQL)  (demo data)   (users, history)
```

Query pipeline:

1. User submits a question.
2. Backend reads the live schema (cached).
3. Gemini generates one MySQL `SELECT`.
4. `sqlValidator` parses the SQL AST and enforces safety rules.
5. The validated query is wrapped with `MAX_EXECUTION_TIME` and `LIMIT`.
6. MySQL executes it with a read-only database user.
7. Results, SQL, timings, and success/failure status are saved to MongoDB.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Tailwind CSS 4, Axios, Lucide |
| Backend | Node.js, Express 5, JWT, bcryptjs, Zod, Helmet, express-rate-limit |
| AI | `@google/genai` (Gemini 2.5 Flash by default) |
| Databases | MySQL 8 (demo data), MongoDB (users + query history) |
| Testing | Vitest, Supertest, Testing Library, jsdom |
| Deployment | Render (API), Vercel (frontend), MongoDB Atlas, managed MySQL |

---

## Project structure

```
NexQuery/
├── backend/
│   ├── config/          # MySQL, MongoDB, environment validation
│   ├── controllers/     # Auth, query, schema handlers
│   ├── middleware/      # JWT, validation, rate limits, errors
│   ├── models/          # User, QueryHistory
│   ├── routes/          # /api/auth, /api/query, /api/schema, /api/health
│   ├── services/        # Gemini, schema, execution, orchestration
│   ├── scripts/         # Manual validator/schema/Gemini/export scripts
│   ├── tests/           # Vitest + Supertest tests
│   ├── utils/           # SQL validator, AppError
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  # Layout, header, sidebar, query editor
│   │   ├── context/     # Auth provider and context
│   │   ├── pages/       # Login, Signup, Dashboard, History, Schema
│   │   ├── services/    # Axios client
│   │   └── utils/       # JWT helpers, CSV export
│   └── vercel.json
├── database/            # schema.sql and seed.sql
├── .github/workflows/   # CI
├── render.yaml
└── README.md
```

---

## Prerequisites

- Node.js 22.14+
- MySQL 8+
- MongoDB 7+ (local or Atlas)
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

---

## Quick start

### 1. Clone and install

```bash
git clone <your-repo-url>
cd NexQuery

cd backend
npm install

cd ../frontend
npm install
```

### 2. Create databases

Start MySQL and MongoDB, then import the demo data:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p querycraft_demo < database/seed.sql
```

MongoDB does not need manual setup. NexQuery creates the `users` and `queryhistories` collections on first use.

### 3. Configure environment variables

```bash
cd backend
copy .env.example .env        # Windows
# cp .env.example .env        # macOS/Linux
```

Fill in MySQL, MongoDB, JWT, and Gemini values. Generate a strong JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Frontend:

```bash
cd ../frontend
copy .env.example .env        # Windows
# cp .env.example .env
```

`VITE_API_URL` should point to the backend API, for example `http://localhost:5000/api`.

### 4. Run

Terminal 1:

```bash
cd backend
npm run dev
```

Terminal 2:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`, create an account, and ask a question such as:

> Which products cost more than 10,000?

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port. Default `5000` |
| `NODE_ENV` | No | `development`, `test`, or `production` |
| `FRONTEND_URL` | Production | Allowed CORS origin(s), comma-separated |
| `MYSQL_HOST` | Yes | MySQL host |
| `MYSQL_PORT` | No | Default `3306` |
| `MYSQL_USER` | Yes | Database user (use a read-only user in production) |
| `MYSQL_PASSWORD` | Yes | Database password |
| `MYSQL_DATABASE` | Yes | `querycraft_demo` |
| `MYSQL_SSL` | No | Set to `true` for hosted MySQL that requires TLS |
| `MYSQL_SSL_CA` | No | Optional provider CA certificate (escape line breaks as `\n`) |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | At least 32 characters |
| `GEMINI_API_KEY` | Yes | Google Gemini API key |
| `GEMINI_MODEL` | No | Default `gemini-2.5-flash` |
| `MAX_RESULT_ROWS` | No | Hard row cap. Default `100` |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Yes | Backend API base URL, including `/api` |

---

## Read-only database user

For a real deployment, never connect NexQuery with a root account. Create a user that can only read the demo database:

```sql
CREATE USER 'nexquery_readonly'@'%' IDENTIFIED BY 'replace_with_a_strong_password';
GRANT SELECT ON querycraft_demo.* TO 'nexquery_readonly'@'%';
FLUSH PRIVILEGES;
```

Then set `MYSQL_USER=nexquery_readonly` and its password in the backend environment. The app's SQL validator is a second layer of defense, not a replacement for database permissions.

---

## API reference

All routes are prefixed with `/api`. Protected routes need `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | No | API + database health |
| `POST` | `/auth/register` | No | Create account |
| `POST` | `/auth/login` | No | Sign in and receive JWT |
| `GET` | `/auth/profile` | Yes | Current user |
| `POST` | `/query` | Yes | Generate, validate, execute, and save a query |
| `GET` | `/query/stats` | Yes | Dashboard statistics |
| `GET` | `/query/history` | Yes | Paginated history (`page`, `limit`, `search`) |
| `GET` | `/query/history/:id` | Yes | One history item |
| `DELETE` | `/query/history/:id` | Yes | Delete a history item |
| `GET` | `/schema` | Yes | Tables, columns, keys, relationships |

Example query request:

```json
{
  "question": "Show the top 5 most expensive products"
}
```

Example response (abridged):

```json
{
  "success": true,
  "data": {
    "question": "Show the top 5 most expensive products",
    "generatedSQL": "SELECT * FROM products ORDER BY price DESC LIMIT 5",
    "validatedSQL": "SELECT /*+ MAX_EXECUTION_TIME(10000) */ * FROM (...) AS querycraft_result LIMIT 100",
    "results": [{ "product_id": 1, "product_name": "Laptop", "price": "55000.00" }],
    "rowCount": 1,
    "executionTimeMs": 4
  }
}
```

---

## SQL safety model

`backend/utils/sqlValidator.js` parses SQL with `node-sql-parser` and rejects anything that is not a single read-only `SELECT`:

- Only one statement
- Only `SELECT`
- Only tables that exist in the configured database
- Only the configured database (no cross-database access)
- No locking reads (`FOR UPDATE`, `LOCK IN SHARE MODE`)
- No `SELECT ... INTO`
- No CTEs
- No dangerous functions such as `SLEEP`, `BENCHMARK`, `LOAD_FILE`, `GET_LOCK`
- Results wrapped in an outer `LIMIT`
- MySQL `MAX_EXECUTION_TIME` hint applied

Failed generations and failed validations are recorded in MongoDB with status `failed` and an error message.

---

## Scripts

### Backend

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start with nodemon |
| `npm start` | Start the API |
| `npm test` | Run Vitest + Supertest |
| `npm run test:validator` | Print allow/reject results for sample SQL |
| `npm run test:schema` | Print the live introspected schema |
| `npm run test:gemini` | Generate SQL for a sample question |
| `npm run export:db` | Regenerate `database/schema.sql` and `database/seed.sql` |
| `npm run import:db` | Load `schema.sql` and `seed.sql` into the configured MySQL server |

### Frontend

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest + Testing Library |
| `npm run preview` | Preview the production build |

---

## Testing

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm run lint
npm test
npm run build
```

CI runs all of the above on every push and pull request to `main`.

---

## Deployment

### Backend on Render

1. Push the repository to GitHub.
2. In Render, create a **Web Service** from the repo, or use the included `render.yaml` Blueprint.
3. Set the root directory to `backend`.
4. Build command: `npm ci`, start command: `npm start`.
5. Add all backend environment variables. Set `NODE_ENV=production` and `FRONTEND_URL` to your Vercel URL.
6. Use a managed MySQL provider (Aiven, Railway, PlanetScale) and MongoDB Atlas.
7. Health check path: `/api/health`.

### Frontend on Vercel

1. Import the repository.
2. Set the root directory to `frontend`.
3. Framework preset: Vite. Build command: `npm run build`, output directory: `dist`.
4. Add `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
5. Deploy. `vercel.json` already handles SPA rewrites.

After deploying, update the Render `FRONTEND_URL` to the final Vercel domain and redeploy the API.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Missing required environment variables` | Copy `.env.example` to `.env` and fill every value |
| CORS error in the browser | Set `FRONTEND_URL` to the exact frontend origin (no trailing slash) |
| `AI service is not configured` | Set a valid `GEMINI_API_KEY` |
| `Generated SQL was rejected` | Rephrase using tables/columns from the Schema Explorer page |
| MySQL connection refused | Check host, port, user, password, and that MySQL is running |
| MongoDB connection failed | Check `MONGODB_URI` and IP allowlist on Atlas |
| Rate limit messages | Auth is limited to 10 requests / 15 min; queries to 20 / min |
| Blank page after deploy | Confirm `VITE_API_URL` is set at build time and rewrites are active |

---

## Roadmap ideas

- Saved queries and favorites
- Team workspaces and roles
- Query explanation panel
- More database engines (PostgreSQL)
- Optional chart builder

---

## License

MIT. Use it, learn from it, and ship it.
