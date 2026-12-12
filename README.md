# NEPHORA
**Intelligent Cloud Infrastructure Management & Optimization Platform** · Harshini T S

Explore a synthetic AWS estate across four regions, trace projected spend, and review idle compute and configuration findings. This portfolio project is under development. See [verification](VERIFICATION.md) before using it.

[Explore the public simulation](https://harshini-003.github.io/Nephora/) | [Screenshot gallery](docs/screenshots) | [Technical interview guide](INTERVIEW.md)

![Cloud overview](docs/screenshots/Overview.png)

## Try a five-minute investigation
1. Open Overview. Compare 7 and 90 days of spend and open Forecast.
2. Search Resources for `atlas-ec2-100`. Check CPU and the monthly rate.
3. Visit More → Recommendations. Accept a review and inspect Audit. Accepting records intent only.
4. Set a budget and CPU threshold. Acknowledge an alert, then inspect Incidents.
5. Filter Reports by region and export a CSV.

## Run locally
In PowerShell with Docker Desktop running, from the repository root

```powershell
./setup.ps1
docker compose up --build -d
docker compose ps
```

Open localhost on port 3090. Sign in as **admin** with the locally generated ADMIN value in .env. Registered accounts start as Viewer. Swagger is on port 8090 at /docs. Keep the environment file private and retain it alongside the MySQL volume. See [deployment](DEPLOYMENT.md).

## Portfolio build
With Node 24 run `npm ci`, `npm run demo`, then `npx vite preview --mode demo`. Visit localhost on port 4173 at /Nephora/. No credentials are needed. Browser changes persist in local storage on this origin. Use synthetic inputs only.

## Engineering guide
- [Architecture](ARCHITECTURE.md) and [design decisions](DECISIONS.md)
- [Release checklist](TASKS.md) and [test record](VERIFICATION.md)
- [Interview notes](INTERVIEW.md)

No cloud deployment is required. The UI uses synthetic metrics in both builds. The isolated live discovery endpoint is disabled by default. Never put credentials into the frontend.

## Screens
[Resources](docs/screenshots/Resources.png) | [Forecast](docs/screenshots/Forecast.png) | [Security](docs/screenshots/Security.png) | [Topology](docs/screenshots/Topology.png) | [Terraform](docs/screenshots/Terraform.png) | [Overview-390](docs/screenshots/Overview-390.png)

## Scope
The topology graph displays region membership only. The rules assistant supports spend, savings and security prompts. CloudWatch and Cost Explorer require separate opt-ins and are exposed through the read-only API. Terraform templates are for review. The AWS modules can create billable resources outside the application. No deployment of those resources is required or automated.

## Stack
React, TypeScript, Vite, Tailwind, Motion, ECharts, FastAPI, SQLAlchemy, MySQL 8.4, Redis, Celery, Boto3, scikit-learn, Nginx, Terraform, Docker Compose, Playwright, Vitest, Pytest and GitHub Actions.
