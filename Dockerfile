# Dockerfile for MCP directory listings (Glama, etc.).
#
# The real Gizmo Analytics MCP server is hosted (stateless JSON-RPC over
# HTTP at gizmoanalytics.io/mcp). Directories run a container and talk to
# it over stdio, so this image ships a tiny stdio<->HTTP bridge
# (server.js) that forwards messages to the hosted endpoint. There's no
# build step and no dependencies — server.js uses Node's built-in fetch.
#
# initialize / tools/list are served unauthenticated, so a directory can
# enumerate all tools without credentials. To make live tool *calls*,
# pass an API key via the GIZMO_API_KEY env var (get one at
# gizmoanalytics.io/dashboard/keys).

FROM node:20-alpine

WORKDIR /app

# Only server.js is needed; copy it explicitly so the image stays tiny.
COPY server.js ./

# Optional overrides:
#   GIZMO_MCP_URL  — point at a different endpoint (defaults to prod)
#   GIZMO_API_KEY  — bearer token for authenticated tool calls
ENV GIZMO_MCP_URL="https://gizmoanalytics.io/mcp"

# MCP server speaks JSON-RPC over stdio on stdin/stdout.
ENTRYPOINT ["node", "server.js"]
