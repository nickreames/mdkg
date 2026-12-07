---
title: Release status
description: mdkg 0.7.7 is the current release, and mdkg is Pre-1.0. What you may rely on, what is a draft, what isn't built yet, and how to upgrade from 0.7.6.
---

mdkg is Pre-1.0, and 0.7.7 is the current release. It runs on macOS and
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

## New in 0.7.7

- **Moving a graph to `mdkg-sync`.** `mdkg graph migrate-ref` moves a
  graph's branch from `refs/heads/mdkg-graph` to `refs/heads/mdkg-sync`,
  in ref mode or checkout mode, and never changes a remote. `--dry-run`
  shows the plan and writes nothing, and a run that stops partway is
  finished by running it again. See [Moving a graph to
  `mdkg-sync`](/concepts/git-and-the-graph-ref/#moving-a-graph-to-mdkg-sync).
- **Scoped session context.** `mdkg context pin` takes `--scope`
  (`global`, the default, `orchestrator`, `repo:<name>`, `tag:<tag>` or
  `task:<id>`) and `--priority safety|normal`; a safety pin needs a
  person's ruling and renders first. AGENTS.md keeps only the global pins,
  and scoped pins render into generated `.mdkg/context/*.md` files with an
  `index.md`. A node-seeded `pack` carries the pins in force for its seed
  node. `context.session.agents_md_max_bytes` (default 20480) bounds the
  whole AGENTS.md, and `warn_bytes` warns before it. `mdkg context prune`
  removes expired, superseded and missing pins. See [Session
  context](/agents/running/accounts-and-environment/#session-context).
- **Durable boot dispositions.** `mdkg session boot --dispositions-file`
  records a `hold` or `resume` disposition for the managed sessions it
  lists, in the same transaction that settles them, so a crash between
  the boot and the caller's follow-up doesn't lose a session's resume
  eligibility. `session list --boot-dispositions` and `session show` read
  them, and `mdkg session clear-boot-disposition` clears one.
- **Earliest-due queue query.** `mdkg queue due` returns the earliest-due
  claimable item, filtered by up to 64 handlers and a deadline window, in
  one indexed read that never takes the writer lock.
- **Per-finding fix scope.** `mdkg entry fix --path` declares the paths
  that fix a finding, and a verifier confirms the paths to watch with
  `--confirm-fix-path`. An edit outside a confirmed scope no longer
  re-flags the verified finding.
- **Fixes.** Acknowledging mail its sender superseded reports it as
  `skipped`; graph commits made in process (`context pin`, `unpin`,
  `prune` and `render`, and `config set`'s projection) read your Git
  identity from your Git config files, as `git` does; and `mdkg migrate`
  from 0.6 handles archives, workflow ids and qualified handles.

The [changelog](/project/changelog/#077) lists every change.

## Upgrading from 0.7.6

1. **Upgrade every binary that shares a store, services first.** 0.7.7
   moves the coordinator store from schema 8 to 9, and earlier builds,
   including a long-running service that links `mdkg-api`, refuse a
   schema 9 store. Where a service and CLI binaries share a store, upgrade
   the service and restart it with its store upgrade enabled, check that
   `mdkg doctor` shows `schema 9+msg5` for each shared store (run it with
   0.7.7: a 0.7.6 `doctor` reports the store as newer than its build),
   then replace the CLI binaries, one machine at a time. Until then, keep
   0.7.7 CLI binaries off that store, or set `MDKG_REFUSE_STORE_UPGRADE`
   for them.
2. **The upgrade only adds.** It adds the `session_boot_dispositions`
   table and, where the store has a work queue, two earliest-due indexes;
   nothing the store holds changes, and the mail tables stay at schema 5.
   The first writable 0.7.7 open that can upgrade the store saves a copy
   first, `coord.sqlite.pre-8+msg5-to-9+msg5.sqlite` (or that name with a
   numbered suffix), and `mdkg doctor` then shows `schema 9+msg5`. A store
   marked
   [`coordination.store.managed`](/reference/config-keys/#machine-local-settings)
   is upgraded only through its host's activation or with
   `--allow-store-upgrade`. Plain reads such as `list`, `status` and
   `msg inbox --no-mark` never upgrade a store: until a writable command
   has, they refuse it untouched (`coord.store_failed`).
3. **`MDKG_REFUSE_STORE_UPGRADE` holds it back.** Set to anything but
   empty or `0`, it makes writable commands refuse an older store with
   `store.upgrade_refused`, even with `--allow-store-upgrade`, and leave
   it unchanged. `mdkg doctor` still inspects the store and exits 0. The
   variable doesn't bind
   an application that links `mdkg-api`: it upgrades the store only when
   it opens with `OpenOptions::allow_store_upgrade(true)`. Restarting a
   service on 0.7.7 doesn't by itself show that the store was upgraded;
   `mdkg doctor` does.
4. **The new context keys need 0.7.7 everywhere.** Once the committed
   `.mdkg/config.json` holds a pin's `scopes` or `priority`, or
   `context.session` holds `agents_md_max_bytes`, `warn_bytes` or `repo`,
   0.7.6's `context` commands fail with `config.invalid` and its `doctor`
   reports a problem. That is in Git, so a store restore doesn't undo it:
   use them only once every binary reading the graph runs 0.7.7.
5. **Your graph branch can move.** `mdkg graph migrate-ref` moves a graph
   from `mdkg-graph` to `mdkg-sync` when you choose; nothing moves on its
   own. When `mdkg.graph.remote` is set without `mdkg.graph.remoteRef`, it
   pins `mdkg.graph.remoteRef` to the old branch, so pushes keep their
   remote target. In a fresh clone, `mdkg install --setup
   <local|personal|professional>` (with `--graph-remote <name>` for
   `professional` when no graph remote is configured) now adopts a local
   `mdkg-sync` first, even beside a fetched `mdkg-graph` a migration left
   on the remote; otherwise a lone `mdkg-graph`, local or fetched, or a
   fetched `mdkg-sync`. It stops until you set `mdkg.graph.ref` when a
   local `mdkg-graph` sits beside any `mdkg-sync`, or when neither branch
   is local and both are fetched. A plain `mdkg install` keeps checkout
   mode. See
   [Git and the graph ref](/concepts/git-and-the-graph-ref/#installing-a-setup).
6. **Refresh the `mdkg-workflow` skill and the projections** where they
   are installed, once `mdkg --version` prints 0.7.7:

   ```sh
   mdkg skills add mdkg-workflow --replace
   mdkg install
   ```

   `--replace` overwrites `.mdkg/skills/mdkg-workflow/SKILL.md`, so add
   any local changes to it again afterwards. Add `--mcp-actor <name>` to
   `mdkg install` if your MCP configs need an actor.

### Coming from 0.7.5

PyPI went from 0.7.5 to 0.7.7, with no 0.7.6 build in between. 0.7.7
upgrades a 0.7.5 store (schema 7) to schema 9 in one step, and names its
copy `coord.sqlite.pre-7+msg5-to-9+msg5.sqlite`. The 0.7.6 changes apply
to you too: new graphs start on `mdkg-sync`, and active task nodes need
EARS sections, with a committed baseline for the active tasks you already
have. See
[Upgrading from 0.7.5](/project/changelog/#upgrading-from-075) in the
changelog. To go back, follow [Going back to 0.7.6](#going-back-to-076)
below with 0.7.5 in place of 0.7.6: with 0.7.7, restore
`coord.sqlite.pre-7+msg5-to-9+msg5.sqlite`, the copy taken before the
upgrade from 0.7.5, then switch every binary back to 0.7.5.

### Going back to 0.7.6

1. With 0.7.7, unpin any pin that has a scope or a priority, and remove
   `agents_md_max_bytes`, `warn_bytes` and `repo` from `context.session`,
   so 0.7.6 can read the committed config.
2. Stop every process using the store.
3. Restoring drops every write made to the store after the upgrade. With
   0.7.7, run `mdkg store snapshots` to find the pre-upgrade copy, then
   `mdkg store restore <copy>`.
4. Switch every binary back to 0.7.6 before reopening the store.

Each release's upgrade notes are in the [changelog](/project/changelog/).
Going back from 0.7.6 to 0.7.5 is in the changelog's [Upgrading from
0.7.5](/project/changelog/#upgrading-from-075); from 0.7.5 to 0.7.4 takes
more than a store restore: see
[Going back to 0.7.4](/start-here/troubleshooting/#going-back-to-074).

## Known issues in 0.7.5

These were found in 0.7.5 and are still open in 0.7.7: neither the 0.7.6
nor the 0.7.7 changelog lists them as fixed.

- **MCP in an ordinary checkout needs an actor.** Start `mdkg mcp` with
  `--as <name>` (or set `MDKG_ACTOR`) for tools that need an actor, such
  as leases and mail; from 0.7.6, `mdkg install --mcp-actor <name>` can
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
