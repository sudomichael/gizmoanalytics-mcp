#!/usr/bin/env node
"use strict";

// Stdio <-> HTTP bridge for the hosted Gizmo Analytics MCP server.
//
// The real server is hosted (stateless JSON-RPC 2.0 over HTTP POST) at
// gizmoanalytics.io/mcp. Directory listings like Glama run a server in a
// container and talk to it over stdio, so this thin shim reads newline-
// delimited JSON-RPC messages on stdin, forwards each as an HTTP POST to
// the hosted endpoint, and writes the JSON response back to stdout.
//
// No dependencies, no build step — just Node's global fetch (Node 18+).
//
// The endpoint serves initialize / tools/list unauthenticated (that's
// what discovery probes call). Tool *invocations* need an API key, which
// the directory's sandbox won't have — that's expected; listing the
// tools is all a directory needs.

const ENDPOINT =
  process.env.GIZMO_MCP_URL || "https://gizmoanalytics.io/mcp";

// A user can pass their API key through for live tool calls; harmless
// when absent (discovery doesn't need it).
const API_KEY = process.env.GIZMO_API_KEY || "";

async function forward(message) {
  const headers = { "Content-Type": "application/json" };
  if (API_KEY) headers["Authorization"] = `Bearer ${API_KEY}`;

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify(message),
  });

  // Notifications (no id) get no response from the server and expect
  // none back over stdio either.
  const text = await res.text();
  return text.trim() ? text : null;
}

let buffer = "";
let stdinEnded = false;
let pending = 0;

// Exit only once stdin is closed AND every forwarded request has
// resolved — otherwise we'd kill in-flight fetches and drop responses.
function maybeExit() {
  // Don't process.exit() — that can truncate buffered stdout. Once
  // there's no more input and nothing in flight, simply stop holding
  // the event loop open and let Node drain stdout and exit on its own.
  if (stdinEnded && pending === 0) process.stdin.pause();
}

function handleLine(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    // Not valid JSON — skip rather than crash the bridge.
    return;
  }

  pending++;
  forward(message)
    .then((response) => {
      if (response !== null) process.stdout.write(response + "\n");
    })
    .catch((err) => {
      // Surface transport failures as a JSON-RPC error so the client
      // sees something actionable instead of a silent hang.
      if (message && message.id !== undefined) {
        process.stdout.write(
          JSON.stringify({
            jsonrpc: "2.0",
            id: message.id,
            error: { code: -32603, message: String(err) },
          }) + "\n"
        );
      }
    })
    .finally(() => {
      pending--;
      maybeExit();
    });
}

process.stdin.setEncoding("utf8");

process.stdin.on("data", (chunk) => {
  buffer += chunk;
  let newline;
  while ((newline = buffer.indexOf("\n")) !== -1) {
    const line = buffer.slice(0, newline).trim();
    buffer = buffer.slice(newline + 1);
    if (line) handleLine(line);
  }
});

process.stdin.on("end", () => {
  // Flush any trailing line not terminated by a newline.
  const last = buffer.trim();
  if (last) handleLine(last);
  stdinEnded = true;
  maybeExit();
});
