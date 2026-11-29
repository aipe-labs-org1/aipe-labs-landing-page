#!/usr/bin/env sh
# Status the local app (frontend + backend). Works from any folder.
exec node "$(dirname "$0")/local.mjs" status "$@"
