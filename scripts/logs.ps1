# Logs the local app (frontend + backend). Works from any folder:
#   .\aipe-labs-landing-page\scripts\logs.ps1   (from the outer folder)
#   .\scripts\logs.ps1                          (from the app folder)
# Options: --port 4000
node (Join-Path $PSScriptRoot "local.mjs") logs @args
exit $LASTEXITCODE
