# Stop the local app (frontend + backend). Works from any folder:
#   .\aipe-labs-landing-page\scripts\stop.ps1   (from the outer folder)
#   .\scripts\stop.ps1                          (from the app folder)
# Options: --port 4000
node (Join-Path $PSScriptRoot "local.mjs") stop @args
exit $LASTEXITCODE
