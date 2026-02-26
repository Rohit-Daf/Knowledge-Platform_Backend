# Knowledge Sharing Platform – Backend API

REST API for the **Knowledge Sharing Platform with AI Assist** (CDAC 2026). Built with **Node.js** and **Express** (plain JavaScript). Handles authentication, article CRUD, search/filter, and AI-assisted writing (improve content, summarize, suggest tags).

---

## 1. Approach

### Architecture overview

- **Stack:** Node.js, Express, MySQL (via `mysql2`), JWT auth, OpenAI-compatible API for AI features.
- **Flow:** Client sends HTTP requests → Express routes → controllers → models (raw SQL) or AI service → MySQL / external AI API → JSON response.
- **Auth:** Stateless JWT. Client sends `Authorization: Bearer <token>`; `authMiddleware` verifies and attaches `req.user` for protected routes.

```mermaid
flowchart LR
  Client[Client]
  Express[Express]
  Routes[Routes]
  AuthMW[Auth Middleware]
  Controllers[Controllers]
  Models[Models]
  DB[(MySQL)]
  AIService[AI Service]
  OpenAI[OpenAI API]
  Client --> Express
  Express --> Routes
  Routes --> AuthMW
  AuthMW --> Controllers
  Controllers --> Models
  Controllers --> AIService
  Models --> DB
  AIService --> OpenAI
```

### Folder structure

```
backend/
├── server.js                 # App entry: dotenv, CORS, routes, error handler
├── package.json
├── .env.example              # Template for environment variables
├── config/
│   └── db.js                 # MySQL connection pool (mysql2)
├── middleware/
│   ├── authMiddleware.js     # JWT verification, sets req.user
│   └── errorHandler.js       # Central error response
├── models/
│   ├── userModel.js          # User CRUD / lookup by email or id
│   ├── articleModel.js       # Article CRUD, list with search/filter, by author
│   └── tagModel.js           # Tag upsert, article-tag relations
├── controllers/
│   ├── authController.js     # signup, login, me, logout
│   ├── articleController.js  # Article CRUD + auto-summary on create/update
│   └── aiController.js       # improve, summarize, suggest-tags
├── routes/
│   ├── authRoutes.js         # /api/auth
│   ├── articleRoutes.js      # /api/articles
│   └── aiRoutes.js           # /api/ai
├── services/
│   └── aiService.js          # Calls OpenAI (improve, summarize, suggest tags)
└── sql/
    └── schema.sql            # Tables: users, articles, tags, article_tags
```

### Key design decisions

- **Plain JavaScript only** – No TypeScript, to match assignment requirements.
- **Raw SQL with `mysql2`** – No ORM; simple `execute()` in model files for full control and clarity.
- **JWT only** – No session store; logout is client-side (discard token). Optional token blacklist can be added later.
- **AI in backend only** – All AI calls (OpenAI) from `aiService.js`; API key stays server-side. Endpoints require auth so only registered users use AI.
- **Summary on create/update** – If the client does not send a summary, the backend calls the AI summarize API and stores the result in `articles.summary` for list cards.
- **.env path** – `dotenv` is configured to load `backend/.env` from `__dirname` so credentials load correctly regardless of the directory from which the server is started.

---

## 2. API overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | No | Health check |
| POST | `/api/auth/signup` | No | Register (username, email, password) |
| POST | `/api/auth/login` | No | Login (email, password) → `{ user, token }` |
| GET | `/api/auth/me` | Yes | Current user |
| POST | `/api/auth/logout` | Yes | Logout (client discards token) |
| GET | `/api/articles` | No | List articles (query: `q`, `category`, `page`, `limit`) |
| GET | `/api/articles/:id` | No | Single article with author and tags |
| POST | `/api/articles` | Yes | Create article (title, category, content, tags, optional summary) |
| PUT | `/api/articles/:id` | Yes (owner) | Update article |
| DELETE | `/api/articles/:id` | Yes (owner) | Delete article |
| GET | `/api/articles/me/list` | Yes | Current user’s articles |
| POST | `/api/ai/improve` | Yes | Body: `{ title?, content }` → improved title and content |
| POST | `/api/ai/summarize` | Yes | Body: `{ content }` → `{ summary }` |
| POST | `/api/ai/suggest-tags` | Yes | Body: `{ content }` → `{ tags }` |

Protected routes expect header: `Authorization: Bearer <JWT>`.

---

## 3. Setup instructions

### Prerequisites

- **Node.js** (v18 or later recommended)
- **MySQL** (e.g. 8.x) with a database and user for the app

### Environment variables

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```
2. Edit `backend/.env` and set:

   | Variable | Description |
   |----------|-------------|
   | `PORT` | Server port (default `5000`) |
   | `DB_HOST` | MySQL host (e.g. `localhost`) |
   | `DB_PORT` | MySQL port (default `3306`) |
   | `DB_USER` | MySQL username |
   | `DB_PASSWORD` | MySQL password |
   | `DB_NAME` | Database name (e.g. `knowledge_platform`) |
   | `JWT_SECRET` | Secret used to sign JWTs (use a long random string) |
   | `CLIENT_ORIGIN` | Frontend origin for CORS (e.g. `http://localhost:3000`) |
   | `AI_API_KEY` | OpenAI API key (for improve/summarize/suggest-tags) |

Do not commit `.env`; it is for local/secret config only.

### Database setup

1. Create the database (if needed):
   ```sql
   CREATE DATABASE IF NOT EXISTS knowledge_platform;
   ```
2. Run the schema:
   ```bash
   mysql -u YOUR_USER -p knowledge_platform < sql/schema.sql
   ```
   Or open `sql/schema.sql` in MySQL Workbench and execute it against `knowledge_platform`.

### Install and run

From the `backend` directory:

```bash
npm install
npm start
```

For development with auto-restart:

```bash
npm run dev
```

Server listens on `http://localhost:5000` (or the port set in `PORT`). Test health:

```bash
curl http://localhost:5000/api/health
```

---

## 4. AI usage (assignment requirement)

- **Tools used:** Cursor AI for implementation and structure; ChatGPT/Claude can be used similarly for boilerplate, SQL, and API design.
- **Where AI was used:**
  - Project layout (folders, separation of routes/controllers/models/services).
  - Express setup, CORS, and error handling.
  - JWT auth flow and middleware.
  - MySQL schema design and raw query patterns.
  - OpenAI integration (prompts for improve, summarize, suggest tags) and error handling.
  - README structure and setup steps.
- **What was reviewed or done manually:**
  - Validation of assignment requirements (PDF) and sticking to the stated stack (Node.js, Express, MySQL, no TypeScript).
  - Security: password hashing (bcrypt), JWT secret and env usage, no API key on frontend.
  - Correct ownership checks (only author can edit/delete articles).
  - Loading `.env` from the backend directory so DB credentials work regardless of run directory.
  - Testing signup/login and article CRUD (e.g. via Postman) and fixing DB connection/configuration issues.

---

## 5. License

ISC (or as required by your institution).
