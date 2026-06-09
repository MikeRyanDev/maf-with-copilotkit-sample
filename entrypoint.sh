#!/bin/bash
set -e

# Start .NET agent on port 8000
cd /app/agent
ASPNETCORE_URLS="http://0.0.0.0:8000" ./ProverbsAgent &
AGENT_PID=$!
cd /app

# Start Hono app server
PORT=${PORT:-3000} node dist-server/server.js &
APP_PID=$!

wait -n $AGENT_PID $APP_PID
EXIT_CODE=$?
kill $AGENT_PID $APP_PID 2>/dev/null || true
exit $EXIT_CODE
