# Backend foundation

The backend contains the FastAPI application, SQLAlchemy models and venture persistence services. The HTTP API currently exposes service health only. Venture services and the frontend editor are not connected to HTTP operations. Account identity and workspace access remain unresolved.

## Local setup

Use Python 3.12 or newer and a PostgreSQL database. From the repository root in PowerShell

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -e '.[dev]'
Copy-Item .env.example .env
```

Set `FOUNDEX_DATABASE_URL` in the local `.env` to your PostgreSQL connection URL, using the `postgresql+psycopg://` driver prefix. The example contains placeholders. The environment file is excluded from Git.

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

The service runs on port 8000. `GET /api/v1/health` reports process availability. `GET /api/v1/health/ready` also checks the configured database connection.

## Frontend

From the repository root in another terminal

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

The Vite development server forwards `/api` to the local backend. A production host needs to serve the frontend and route `/api` to the backend.

## Tests

From `backend`

```powershell
.\.venv\Scripts\python.exe -m pytest
```

The default persistence and migration tests use temporary SQLite databases.

## Optional local PostgreSQL integration tests

Use a disposable local PostgreSQL database whose name ends in `_test`. The test
database user needs permission to create and remove schemas. The tests create
and remove a unique schema per test and never use `FOUNDEX_DATABASE_URL`.
No production connection should be used.

Set the test URL in the current PowerShell session, replacing the placeholders
with the local test database details.

```powershell
$env:FOUNDEX_TEST_DATABASE_URL = 'postgresql+psycopg://LOCAL_USER:LOCAL_PASSWORD@localhost:5432/foundex_test'
.\.venv\Scripts\python.exe -m pytest tests/test_postgresql.py -q
Remove-Item Env:FOUNDEX_TEST_DATABASE_URL
```

Without the test URL, these tests are skipped. They exercise migration upgrade,
model comparison, downgrade, and venture persistence across separate sessions.

From `frontend`

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```
