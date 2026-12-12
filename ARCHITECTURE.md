# Data flow
```mermaid
flowchart LR
 Browser --> Nginx --> FastAPI
 FastAPI --> MySQL
 FastAPI --> Redis
 Beat --> Redis --> Celery
 Celery --> Redis
 FastAPI -. optional discovery .-> STS
 Pages --> BrowserStorage
```
The strict TypeScript client uses React Router hashes, TanStack Query for state reads, Zustand for the bearer session, Hook Form, Zod, Lucide, Motion, Tailwind and ECharts. The static build reads api/data.json directly. Vite substitutes the mode at build time.

FastAPI validates requests with Pydantic. SQLAlchemy stores users and append-only actions in one local workspace. A single transaction saves each role change with its audit entry. Redis holds hashed session identifiers for one hour and a per-name login counter. Celery Beat schedules a forecast every five minutes.

The cost series contains 90 synthetic daily observations. Historical totals differ from current run rates. Pandas and NumPy prepare the regression features. Scikit-learn fits days 1–83, computes mean absolute error on the final week, then refits on all 90 days. The demo independently solves least squares. A linear model ignores seasonality. The 30% savings scenario assumes capacity can be reduced and needs validation before action.

API endpoints include POST /api/register, /api/login, /api/logout, /api/events and GET /api/state, /api/live. Send the login result as a Bearer token. Viewers read, engineers triage, analysts set budgets and administrators manage roles. See FastAPI /docs for schemas.
