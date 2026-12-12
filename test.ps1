Set-Location $PSScriptRoot
npm.cmd test
if ($LASTEXITCODE) { exit $LASTEXITCODE }
npm.cmd run demo
if ($LASTEXITCODE) { exit $LASTEXITCODE }
docker compose exec -T api python -m pytest -q
if ($LASTEXITCODE) { exit $LASTEXITCODE }
node verify.mjs
