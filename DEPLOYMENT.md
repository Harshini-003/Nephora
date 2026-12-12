# Operations
First run setup.ps1 in PowerShell. For POSIX shells use

```sh
umask 077
test -f .env || printf 'DB_PASSWORD=%s\nADMIN=%s\n' "$(openssl rand -hex 16)" "$(openssl rand -hex 16)" > .env
docker compose up --build -d
```

Restart with docker compose restart. Stop with docker compose down. Keep the database volume and .env. Inspect docker compose logs api worker if startup fails. The initial admin password is read once. Changing .env alone will not reset it. Redis restarts may invalidate sessions.

For development run npm ci and npm run dev alongside the services. For verification run npm test, npm run demo and docker compose exec -T api python -m pytest. Start npx vite preview --mode demo before node browser.mjs.

Pages uses the demo build from main. The demo job gates static publishing. Services run independently. Do not issue a release tag until both pass and all acceptance checks have evidence.

## Optional AWS discovery
Keep LIVE unset for normal use. AWS API requests, logs and related services can incur charges. Only after reviewing pricing and obtaining account authorization, provide a short-lived read-only identity via the SDK provider chain to the API container, set AWS_REGION and LIVE=enabled, and optionally ROLE_ARN. Recreate the API. Only administrators can request /api/live. Use a dedicated role limited to the list and describe operations in api/cloud.py plus STS identity. Scope AssumeRole to the designated role. METRICS=enabled and BILLING=enabled independently opt into potentially billable CloudWatch and Cost Explorer calls. Leave these unset unless you have approved the pricing. Do not share live results publicly.
