# Smart PM Backend (Starter)

FastAPI backend for the Smart Product Manager Next.js application.

## Included in this first backend milestone

- FastAPI application and interactive API documentation
- Environment-based configuration
- SQLAlchemy database connection
- SQLite by default for quick local setup; PostgreSQL supported through `DATABASE_URL`
- Project CRUD endpoints
- Requirement CRUD endpoints
- Health endpoint
- CORS configuration for the Next.js development server
- `/api/chat` endpoint matching the current frontend request/response shape
- Optional OpenAI chat integration (the API key stays on the backend)

## 1. Requirements

- Python 3.11 or newer
- PostgreSQL 15+ (optional for the first local run; SQLite works without it)

## 2. Setup on Windows PowerShell

Open a terminal in this `backend` folder:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Start the API:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open:
- API health: http://127.0.0.1:8000/health
- Swagger documentation: http://127.0.0.1:8000/docs

## 3. PostgreSQL configuration

The starter runs with SQLite by default. To use PostgreSQL, create a database named `smartpm` and update `.env`:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/smartpm
```

Do not commit `.env` or real credentials to GitHub.

## 4. Connect the Next.js frontend

Create or update `frontend/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

The frontend must call the backend using this base URL. The current chat code calls the relative path `/api/chat`; it will need a small change to use:

```tsx
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

const response = await fetch(`${API_BASE_URL}/api/chat`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ messages, model, temperature }),
});
```

Keep the existing fallback response if the backend is unavailable.

## 5. API endpoints

### Health
- `GET /health`

### Projects
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/{project_id}`
- `PATCH /api/projects/{project_id}`
- `DELETE /api/projects/{project_id}`

### Requirements
- `GET /api/projects/{project_id}/requirements`
- `POST /api/projects/{project_id}/requirements`
- `GET /api/requirements/{requirement_id}`
- `PATCH /api/requirements/{requirement_id}`
- `DELETE /api/requirements/{requirement_id}`

### AI chat
- `POST /api/chat`

If `OPENAI_API_KEY` is not configured, `/api/chat` returns HTTP 503. The frontend can then use its existing local fallback. Configure the key only in the backend `.env` file.

## 6. Current scope and next milestones

This is the first backend foundation, not the complete Smart PM backend. It does not yet include user authentication, user-story/sprint endpoints, multi-agent orchestration, file storage, audit logs, or external integrations. Those should be added in separate tested milestones.
