# Shelter PR - Backend API

FastAPI backend with SQLAlchemy and Pydantic. Uses AWS Cognito, Bedrock, and SageMaker when configured.

## Stack

- **FastAPI** - API framework
- **SQLAlchemy 2.0** (async) - ORM
- **Pydantic v2** - Validation and settings
- **PostgreSQL** - Database (asyncpg driver)
- **AWS** - Cognito (auth), Bedrock (AI pitches), SageMaker (optional ML)

## Setup

### 1. Virtual environment and dependencies

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
```

### 2. Environment

```bash
cp .env.example .env
# Edit .env: set DATABASE_URL, SECRET_KEY, and optionally AWS/Cognito/Bedrock vars
```

### 3. Database

Create a PostgreSQL database, then:

```bash
# Create tables (dev)
python -m scripts.init_db

# Optional: seed admin user
python -m scripts.seed_user
# Login: admin@shelterpr.com / admin123
```

For production, use Alembic:

```bash
# Set sqlalchemy.url in alembic.ini or via env
alembic upgrade head
```

### 4. Run

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- API: http://localhost:8000
- Docs: http://localhost:8000/docs
- Redoc: http://localhost:8000/redoc

## API base path

All v1 routes are under **`/api/v1`**.

| Area | Prefix | Description |
|------|--------|-------------|
| Auth | `/api/v1/auth` | login, signup, profile, refresh |
| Clients | `/api/v1/clients` | CRUD client profiles |
| Pitches | `/api/v1/pitches` | Pitch history, clone, compare |
| Pitch AI | `/api/v1/pitch` | run-model, drafts, media-opportunities, ai-chat, conversations |
| Opportunities | `/api/v1/opportunities` | Tracker CRUD, status, activity |
| Editorial | `/api/v1/editorial` | Submissions, review, assign |
| Analytics | `/api/v1/analytics` | Dashboard, campaigns, channels, trends, reports |
| Notifications | `/api/v1/notifications` | List, read, settings |
| Workspace | `/api/v1/workspace` | Clients list, switch context |
| Data importer | `/api/v1/data-importer` | Upload, status, errors, formats |
| Security | `/api/v1/security` | Status, activity, scan, recommendations |
| Help | `/api/v1/help` | Articles, tickets |

## AWS configuration

- **Cognito**: Set `USE_COGNITO=true`, `COGNITO_USER_POOL_ID`, `COGNITO_APP_CLIENT_ID`, and optionally `COGNITO_APP_CLIENT_SECRET` / `COGNITO_REGION`. JWTs are then validated against Cognito.
- **Bedrock**: Set `ENABLE_BEDROCK=true`, `BEDROCK_MODEL_ID`, and AWS credentials (or IAM role). Used for `/api/v1/pitch/run-model` and `/api/v1/pitch/ai-chat`.
- **SageMaker**: Set `ENABLE_SAGEMAKER=true` and `SAGEMAKER_PITCH_ENDPOINT` to call a custom inference endpoint.

Credentials can be provided via `.env` (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) or IAM role when running on AWS.

## Project layout

```
backend/
├── app/
│   ├── api/v1/          # Routes under /api/v1
│   │   ├── api.py       # Router aggregation
│   │   └── endpoints/   # auth, clients, pitches, pitch, opportunities, etc.
│   ├── core/            # config, database, security, dependencies
│   ├── models/          # SQLAlchemy models
│   ├── schemas/         # Pydantic request/response
│   ├── services/        # AWS Cognito, Bedrock, SageMaker
│   ├── utils/
│   └── main.py
├── alembic/             # Migrations
├── scripts/             # init_db, seed_user
├── requirements.txt
├── .env.example
└── README.md
```
