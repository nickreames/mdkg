#!/usr/bin/env node
// Check the hand-written MCP tools page against the server's own tools/list.
//
//   node scripts/check-mcp-tools.mjs [--bin <mdkg binary>]
//
// In a throwaway Git repository (one empty commit, then `init --work
// local`) it starts `<bin> mcp`, asks for tools/list over stdio, and
// compares each tool's name and readOnlyHint with the list items on
// src/content/docs/agents/mcp-tools.md ("- `name` (read-only): ..." or
// "- `name`: ..."). Exits 1 and lists the differences when they disagree.
// The binary defaults to `mdkg`. Uses no network.

import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const page = resolve(here, "..", "src", "content", "docs", "agents", "mcp-tools.md");

function parseArgs(argv) {
  const args = { bin: "mdkg" };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--bin") args.bin = argv[++i];
    else throw new Error(`unknown argument ${argv[i]}; usage: check-mcp-tools.mjs [--bin <mdkg binary>]`);
  }
  if (!args.bin) throw new Error("--bin needs a value");
  return args;
}

function pageTools() {
  const tools = new Map();
  const dupes = [];
  for (const line of readFileSync(page, "utf8").split("\n")) {
    const match = /^- `([A-Za-z0-9_.-]+)`( \(read-only\))?:/.exec(line);
    if (!match) continue;
    if (tools.has(match[1])) dupes.push(match[1]);
    tools.set(match[1], Boolean(match[2]));
  }
  return { tools, dupes };
}

function makeRepo(bin) {
  const dir = mkdtempSync(join(tmpdir(), "mdkg-mcp-check-"));
  const run = (cmd, argv) => execFileSync(cmd, argv, { cwd: dir, stdio: ["ignore", "pipe", "pipe"] });
  try {
    run("git", ["init", "--quiet", "-b", "main"]);
    run("git", ["-c", "user.name=mcp-check", "-c", "user.email=mcp-check@example.invalid", "commit", "--quiet", "--allow-empty", "-m", "empty"]);
    run(bin, ["init", "--work", "local"]);
  } catch (error) {
    rmSync(dir, { recursive: true, force: true });
    throw new Error(`cannot set up the test repository: ${error.message}`);
  }
  return dir;
}

// Newline-delimited JSON-RPC over the server's stdin and stdout.
function serverTools(bin, cwd) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(bin, ["mcp"], { cwd, stdio: ["pipe", "pipe", "pipe"] });
    const waiting = new Map();
    const tools = [];
    let buffer = "";
    let stderr = "";
    let nextId = 1;
    const timer = setTimeout(() => finish(new Error(`no tools/list answer within 30s; stderr: ${stderr.trim()}`)), 30000);
    const finish = (error) => {
      clearTimeout(timer);
      child.stdin.end();
      child.kill();
      if (error) reject(error);
      else resolvePromise(tools);
    };
    const send = (message) => child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
    const request = (method, params) =>
      new Promise((ok, fail) => {
        const id = nextId++;
        waiting.set(id, { ok, fail });
        send({ id, method, params });
      });
    child.on("error", (error) => finish(new Error(`cannot start ${bin} mcp: ${error.message}`)));
    child.on("exit", (code) => {
      if (waiting.size) finish(new Error(`${bin} mcp exited (${code}) before answering; stderr: ${stderr.trim()}`));
    });
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.stdout.on("data", (chunk) => {
      buffer += chunk;
      let at;
      while ((at = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, at).trim();
        buffer = buffer.slice(at + 1);
        if (!line) continue;
        let message;
        try {
          message = JSON.parse(line);
        } catch {
          continue;
        }
        const pending = waiting.get(message.id);
        if (!pending) continue;
        waiting.delete(message.id);
        if (message.error) pending.fail(new Error(`${message.error.code}: ${message.error.message}`));
        else pending.ok(message.result);
      }
    });
    (async () => {
      await request("initialize", {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "check-mcp-tools", version: "1" }
      });
      send({ method: "notifications/initialized" });
      let cursor;
      do {
        const result = await request("tools/list", cursor ? { cursor } : {});
        tools.push(...(result.tools ?? []));
        cursor = result.nextCursor;
      } while (cursor);
      finish();
    })().catch(finish);
  });
}

const args = parseArgs(process.argv.slice(2));
const repo = makeRepo(args.bin);
let served;
try {
  served = await serverTools(args.bin, repo);
} finally {
  rmSync(repo, { recursive: true, force: true });
}

const { tools: listed, dupes } = pageTools();
const problems = dupes.map((name) => `listed twice on the page: ${name}`);
const live = new Map(served.map((tool) => [tool.name, tool.annotations?.readOnlyHint === true]));
for (const [name, readOnly] of live) {
  if (!listed.has(name)) problems.push(`missing from the page: ${name}${readOnly ? " (read-only)" : ""}`);
  else if (listed.get(name) !== readOnly) {
    problems.push(`${name}: the server says ${readOnly ? "read-only" : "not read-only"}, the page says ${listed.get(name) ? "read-only" : "not read-only"}`);
  }
}
for (const name of listed.keys()) {
  if (!live.has(name)) problems.push(`on the page but not served: ${name}`);
}

if (problems.length) {
  console.log(`agents/mcp-tools.md disagrees with ${args.bin} mcp tools/list:`);
  for (const problem of problems) console.log(`- ${problem}`);
  process.exit(1);
}
console.log(`agents/mcp-tools.md matches ${args.bin} mcp tools/list: ${live.size} tools, ${[...live.values()].filter(Boolean).length} read-only`);
