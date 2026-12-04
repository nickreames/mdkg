---
title: Release status
description: mdkg 0.7.6 is the current release, and mdkg is Pre-1.0. What you may rely on, what is a draft, what isn't built yet, and how to upgrade from 0.7.5.
---

mdkg is Pre-1.0, and 0.7.6 is the current release. It runs on macOS and
Linux.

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
- **Person keys.** The `mdkg person` commands for FIDO2 person keys are
  planned for a later release.
- **A networked API.** TCP beyond loopback, TLS, signed requests and the
  remote CLI.
- **A shared ledger across clones.** Leases, mail and the log live in
  each clone's store; pushing a graph ref shares committed content only
  ([Git and the graph ref](/concepts/git-and-the-graph-ref/#a-graph-ref-is-not-a-shared-ledger-yet)).

mdkg's checks on agent turns are guard rails, not a sandbox. See
[Security and limits](/start-here/security/).

## New in 0.7.6

- **Remote peer reach.** `mdkg machine join` checks `status` for a graph
  over a configured command transport. When `--peer` names an already
  enrolled hub peer, it also checks that the hub attests that peer, the
  required features and this build's store schema. It then writes
  `machine.id` and `reach.<graph_id>` to machine-local config, so commands
  and MCP tools route to the owning machine's store over `serve --stdio`.
  Machine enrolment commands aren't built yet and refuse with
  `api.unsupported`.
- **Fenced named mail watches.** One waiter holds each named mail watch,
  deliveries are recorded as attempts, and a delivery that keeps failing
  is parked outside active waits.
- **Store snapshots.** `mdkg store snapshot` captures a consistent copy
  of the coordinator store, and `mdkg store verify` checks one.
- **Session handover.** `mdkg handover` writes a checkpoint, and
  `mdkg orient` assembles a start pack for the next session.
- **The MCP server's actor.** `mdkg mcp` reports the actor it resolved
  and how, and `mdkg install --mcp-actor <name>` sets that actor in the
  MCP configs it writes.
- **Wake and mail hardening**, and a stricter scanner for mdkg's own
  public export.

The [changelog](/project/changelog/#076) lists every change.

## Upgrading from 0.7.5

1. **First replace every `mdkg` binary that shares the store.** 0.7.6 moves the coordinator store from schema 7 to 8,
   and earlier builds refuse a schema 8 store.
2. **The first writable 0.7.6 open that may upgrade the store upgrades
   it.** For an unmanaged store, that's the first command that opens the
   coordinator store for writing. A store marked
   [`coordination.store.managed`](/reference/config-keys/#machine-local-settings)
   is upgraded only through its host's activation or with
   `--allow-store-upgrade`. With `MDKG_REFUSE_STORE_UPGRADE` set to
   anything but empty or `0`, no process upgrades the store, even with
   `--allow-store-upgrade`. The upgrade copies the store first, to
   `coord.sqlite.pre-7+msg5-to-8+msg5.sqlite` (or that name with a
   numbered suffix), and `mdkg doctor` then shows `schema 8+msg5`.
3. **Your graph ref keeps working.** New graphs default to
   `refs/heads/mdkg-sync`. A graph on `refs/heads/mdkg-graph` stays
   supported indefinitely, and a configured `mdkg.graph.ref` is kept.
   In a fresh clone, a graph branch is adopted through
   `mdkg install --setup <local|personal|professional>`; `--setup
   professional` also needs `--graph-remote <name>` when no graph remote
   is configured. It adopts `mdkg-sync` or `mdkg-graph` when only one is
   found (local branches, plus branches fetched from the graph remote for
   `personal` and `professional`), and stops until you set
   `mdkg.graph.ref` when both exist. A plain `mdkg install` keeps
   checkout mode. See
   [Git and the graph ref](/concepts/git-and-the-graph-ref/#installing-a-setup).
4. **Active tasks need EARS sections.** `new`, `node save` and `validate`
   now check task nodes that aren't `done`, `archived` or `backlog` for
   numbered requirements, `Out of scope` and `Done when` sections, and
   refuse unfilled template lines. If your graph already has active
   tasks, migrate them with both steps together:
   - `mdkg validate --emit-baseline <starting-commit>` prints the
     baseline for that full commit id. Commit it as
     `.mdkg/ears-baseline.json`.
   - `mdkg validate --legacy` then reports the unchanged tasks in the
     baseline as `legacy task:` warnings.

   Without a committed baseline, `--legacy` refuses; without `--legacy`,
   `validate` ignores the baseline.
5. **Refresh the `mdkg-workflow` skill and the projections** where they
   are installed:

   ```sh
   mdkg skills add mdkg-workflow --replace
   mdkg install
   ```

   Add `--mcp-actor <name>` to `mdkg install` if your MCP configs need an
   actor. `--replace` overwrites `.mdkg/skills/mdkg-workflow/SKILL.md`, so
   add any local changes to it again afterwards.

### Going back to 0.7.5

1. Stop every process using the store.
2. Restoring drops every write made to the store after the upgrade,
   such as mail received on 0.7.6. With 0.7.6, run `mdkg store snapshots`
   to find the pre-upgrade copy, then `mdkg store restore <snapshot>`.
3. Switch back to 0.7.5 before reopening the store.

Each release's upgrade notes are in the [changelog](/project/changelog/).
Going back from 0.7.5 to 0.7.4 takes more than a store restore: see
[Going back to 0.7.4](/start-here/troubleshooting/#going-back-to-074).

## Known issues in 0.7.5

These were found in 0.7.5, and the 0.7.6 changelog doesn't list them as
fixed.

- **MCP in an ordinary checkout needs an actor.** Start `mdkg mcp` with
  `--as <name>` (or set `MDKG_ACTOR`) for tools that need an actor, such
  as leases and mail; in 0.7.6, `mdkg install --mcp-actor <name>` can
  write it into the configs. `mdkg agents up` gives its agents one.
  ([Connect an agent](/agents/connect/#by-hand))
- **Commit `.mdkg/` after `init`,** before you run `config show` or
  `entry`.
- **A strict read can drop its own process's locks.** A host's
  wave-receipt dry run that strictly reads a coordination store its
  process already has open can drop that process's SQLite locks. Run the
  dry run in a fresh process with no connection to that store.
- **A goal can't list a local task in `scope_refs`.** With the default
  local work, `validate` and `doctor` fail with `edge.private_target`.
  Use shared work, or leave the task out of `scope_refs`.
- **`install --undo` leaves the graph worktree.** The `/.worktrees/`
  `.gitignore` entry, `.worktrees/graph` and the graph branch stay.

[Troubleshooting](/start-here/troubleshooting/) describes these issues and available workarounds, and
the [changelog](/project/changelog/#known-issues) lists the first three.
