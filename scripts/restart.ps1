# Restart the local app (frontend + backend). Works from any folder:
#   .\aipe-labs-landing-page\scripts\restart.ps1   (from the outer folder)
#   .\scripts\restart.ps1                          (from the app folder)
# Options: --port 4000   --no-db-check
node (Join-Path $PSScriptRoot "local.mjs") restart @args
exit $LASTEXITCODE
