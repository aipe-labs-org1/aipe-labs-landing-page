#!/usr/bin/env sh
# Stop the local app (frontend + backend). Works from any folder.
exec node "$(dirname "$0")/local.mjs" stop "$@"
