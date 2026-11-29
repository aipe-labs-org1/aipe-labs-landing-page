#!/usr/bin/env sh
# Start the local app (frontend + backend). Works from any folder.
exec node "$(dirname "$0")/local.mjs" start "$@"
