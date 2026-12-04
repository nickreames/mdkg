---
title: Interfaces
description: One kernel behind four interfaces (the CLI, MCP, the local HTTP API and the Rust library), with the same claim made through the CLI, HTTP and MCP, and how to embed the kernel in Rust.
---

mdkg implements each operation once: the kernel's in the `mdkg-api`
crate, the agent launcher's in `mdkg-run`. The `mdkg` binary registers
both in one dispatcher, which the CLI, the MCP server and the local HTTP
API share. So an operation that several interfaces offer answers the same
way through each: one JSON envelope with a `schema` naming the output,
`ok`, the `data`, and `diagnostics` with stable codes. Each interface
adds its own admission rules, and not every operation is offered
everywhere: `serve` doesn't serve operator, host or decision operations,
for example. A program that links `mdkg-api` gets the kernel's operations
and a `Report` with the data and diagnostics.

| Interface | For | How you reach it | Reference |
|---|---|---|---|
| CLI | you, scripts, any agent with a shell | `mdkg <command>`; `--json` for the envelope | [Command reference](/reference/commands/) |
| MCP | coding agents whose harness speaks MCP | the harness starts `mdkg mcp` over standard input and output | [MCP tools](/agents/mcp-tools/), [Connect an agent](/agents/connect/) |
| HTTP | local tools and services | `mdkg serve`: a Unix socket, or loopback with a token | [The local API](/reference/local-api/), [API v1 (draft)](/reference/api-v1/) |
| Rust | programs that embed mdkg's kernel | the `mdkg-api` crate | the crate's own API docs |

The CLI, HTTP and MCP examples below make the same claim in one
repository: Ada claims `src/parser.rs` with the CLI, then Bob tries to
claim it over HTTP and over MCP, and is refused the same way. The Rust
section explains how to embed the kernel.

## CLI

Every command runs on its own; nothing has to be running first. A
command with a schema takes `--json` and prints one envelope
(`mdkg schema` lists the schemas by name).

```console
$ mdkg --as ada claim src/parser.rs --json
{
  "schema": "mdkg.claim.v1",
  "ok": true,
  "data": {
    "lease": {
      "id": "lease-0",
      "owner": "ada",
      "scope": "src/parser.rs",
      "status": "active",
      "until": "2026-11-28T01:55:17Z",
      "deadline_ms": 1795830917521,
      "mode": "exclusive"
    },
    "renewed": false
  },
  "diagnostics": []
}
```

A refused command exits with a code that says why: 5 for a conflict
such as a held lease.

## HTTP: `mdkg serve`

`mdkg serve` runs in the foreground and serves this repository's graph
on a Unix socket only your user can open; `--listen` adds loopback TCP
with a bearer token. It prints the socket's path when it starts. Every
request names its actor in the `Mdkg-Actor` header. The routes are API
v1, which is still a draft: `POST /v1/leases` is `mdkg claim`.

```console
$ curl --unix-socket "$SOCK" -H 'Mdkg-Actor: bob' \
    -d '{"target": "src/parser.rs"}' http://localhost/v1/leases
{"schema":"mdkg.claim.v1","ok":false,"diagnostics":[{"code":"coord.lease_held","severity":"error","path":"src/parser.rs","message":"src/parser.rs is held by another lease until 2026-11-28T01:55:17Z (lease-0)","hint":"pick other work, or wait for the lease to end","holders":["ada"]}]}
```

The status is 409. The HTTP status comes from the CLI's exit code, but
read `ok` and the diagnostic codes, not the status.

## MCP: `mdkg mcp`

You don't start `mdkg mcp` yourself: the harness does, from the MCP
config that `mdkg install --enable mcp:<harness>` writes. The agent then
calls tools. The server acts as one actor, settled when it starts: give it
`--as <name>` or `MDKG_ACTOR` unless `mdkg agents up` runs the agent
([who the server acts as](/agents/mcp-tools/#who-the-server-acts-as)). Each result starts with a notice that what follows is
data, not instructions, because lease paths, owners and mail can come
from other agents.

```json
{"jsonrpc": "2.0", "id": 2, "method": "tools/call",
 "params": {"name": "lease_claim", "arguments": {"target": "src/parser.rs"}}}
```

As Bob, the result's second part is the same refusal, and the result is
marked `isError: true`:

```json
{"schema":"mdkg.claim.v1","ok":false,"diagnostics":[{"code":"coord.lease_held","severity":"error","path":"src/parser.rs","message":"src/parser.rs is held by another lease until 2026-11-28T01:55:17Z (lease-0)","hint":"pick other work, or wait for the lease to end","holders":["ada"]}]}
```

## Rust: the `mdkg-api` crate

The kernel is a library too. A host keeps one `Kernel` and opens each
`Graph` by its exact root.

```sh
cargo add mdkg-api
```

mdkg is Pre-1.0, and so is the crate: a minor version may break its
API. Its API docs ship with the crate (`cargo doc -p mdkg-api --open`
in a project that depends on it).
