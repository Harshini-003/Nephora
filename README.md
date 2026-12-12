# NEPHORA
**Intelligent Cloud Infrastructure Management & Optimization Platform** · Harshini T S

Explore a synthetic AWS estate across four regions, trace projected spend, and review idle compute and configuration findings. This portfolio project is under development. See [verification](VERIFICATION.md) before using it.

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
