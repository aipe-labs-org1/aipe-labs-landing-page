# Status the local app (frontend + backend). Works from any folder:
#   .\aipe-labs-landing-page\scripts\status.ps1   (from the outer folder)
#   .\scripts\status.ps1                          (from the app folder)
# Options: --port 4000
node (Join-Path $PSScriptRoot "local.mjs") status @args
exit $LASTEXITCODE
