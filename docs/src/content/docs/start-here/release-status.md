---
title: Release status
description: mdkg is Pre-1.0. What you may rely on today, what is a draft, and what isn't built yet.
---

mdkg is Pre-1.0. It runs on macOS and Linux.

## What you may rely on

- **`--json` output.** A command with a schema prints one envelope with
  stable diagnostic codes and exit codes. `mdkg schema` lists the
  schemas by name (such as `mdkg.list.v1`), and `mdkg schema <command>`
  prints one; a subcommand takes its dotted name, as in
  `mdkg schema msg.send`. A command that keeps following, such as
  `agents events --follow`, prints one envelope per page; `msg watch
  --json` prints one API event per line instead.
- **[Format 0.7](/reference/format/).** Node files, ids, refs, records
  and bundles. The format is frozen for 0.7: a change a 0.7 reader can't
  read means a new format version.
- **Agent definitions and turn receipts**, the
  [lease-authority protocol](/reference/config-keys/#lease-authority), and
  the [MCP tools](/agents/mcp-tools/).

Text output, harness transcripts and the files under the repository's
`<git common dir>/mdkg/` other than the store are internal: read them
through the commands ([API v1](/reference/api-v1/#what-you-may-rely-on-today)).

## Drafts

- **[API v1](/reference/api-v1/)** is a draft of the API mdkg is building
  towards, and its schemas are marked draft.
- **[`mdkg serve`](/reference/local-api/)** is local to one machine. It
  listens on a Unix socket only your user can open, or, if you ask, on
  loopback with a bearer token. It speaks plain HTTP: no TLS and no remote
  listener.
- **The Rust library**, `mdkg-api`, is published on crates.io with the
  binary but has no stable API yet: a minor version may break it
  ([Interfaces](/concepts/interfaces/#rust-the-mdkg-api-crate)).

## Not built yet

- **Windows.** Use WSL.
- **Person keys.** FIDO2 person keys aren't usable from the CLI yet.
- **A networked API.** TCP beyond loopback, TLS, signed requests, machine
  enrolment and remote clients.
- **A shared ledger across clones.** Leases, mail and the log live in
  each clone's store; pushing a graph ref shares committed content only
  ([Git and the graph ref](/concepts/git-and-the-graph-ref/#a-graph-ref-is-not-a-shared-ledger-yet)).

mdkg's checks on agent turns are guard rails, not a sandbox. See
[Security and limits](/start-here/security/).

## Known issues in 0.7.5

- **MCP in an ordinary checkout needs an actor.** Start `mdkg mcp` with
  `--as <name>` (or set `MDKG_ACTOR`) for tools that need an actor, such
  as leases and mail. `mdkg agents up` gives its agents one.
  ([Connect an agent](/agents/connect/#by-hand))
- **Commit `.mdkg/` after `init`,** before you run `config show` or
  `entry`.
- **A strict read can drop another writer's locks.** A strict read of a
  coordination store that another process is writing can drop that
  process's SQLite locks. Only a host's wave-receipt dry run reaches it.
  A fix is planned for 0.7.6.
- **A goal can't list a local task in `scope_refs`.** With the default
  local work, `validate` and `doctor` fail with `edge.private_target`.
  Use shared work, or leave the task out of `scope_refs`. A fix is
  planned for 0.7.6.
- **`install --undo` leaves the graph worktree.** The `/.worktrees/`
  `.gitignore` entry, `.worktrees/graph` and the `mdkg-graph` branch stay.
  A fix is planned for 0.7.6.

[Troubleshooting](/start-here/troubleshooting/) has the fix for each, and
the [changelog](/project/changelog/#known-issues) lists the first three.

## Upgrading

Each release's upgrade notes are in the [changelog](/project/changelog/).
A release that upgrades the coordinator store saves a copy first.
Going back from 0.7.5 to 0.7.4 takes more than restoring that copy: see
[Going back to 0.7.4](/start-here/troubleshooting/#going-back-to-074).
