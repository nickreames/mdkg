---
title: Troubleshooting
description: Common problems when installing mdkg, starting a graph, claiming work and running agents, and where each fix is explained.
---

`mdkg doctor`, run in the repository, checks the build, `PATH`, Git, the
config, the graph, the store, the skill mirrors, MCP, agents and hooks, and
names what it finds. Start there. The [known issues in
0.7.5](/start-here/release-status/#known-issues-in-075) are below too, each
under its problem.

## Install and setup

**`mdkg --version` prints a 0.6 version.** The old TypeScript CLI comes
first on `PATH`. Run `npm uninstall -g mdkg`, then reinstall, or fix
`PATH`. `which -a mdkg` lists every `mdkg` on `PATH`, first one first.
Once the new one runs, `mdkg doctor` confirms that `mdkg` on `PATH` is
this build. See [Install](/start-here/install/#platforms).

**`doctor` warns "the repository has no commit yet".** Work settles on
`main`, and a repository with no commit has none. Make a first commit,
then run `mdkg doctor` again. See the [Quickstart](/start-here/quickstart/).

**`doctor` warns "work settles on `main`, which doesn't exist".** The
repository's main branch has another name. Tell mdkg which one:
`git config mdkg.mainRef <branch>`.

**`mdkg init` says the folder "already has graph … nothing to do".** The
repository already has a `.mdkg/` graph. Use it as it is; `init` changes
nothing.

**`config show` or `entry` says "committed graph config is missing" right
after `init`.** mdkg reads the graph's config from what is committed, and
`init` doesn't commit. Commit the `.mdkg/` folder (`git add -- .mdkg/`, then
`git commit`), as the [Quickstart](/start-here/quickstart/) does, and run
the command again. A known issue in 0.7.5.

**`validate` fails with `edge.private_target` on a goal's `scope_refs`.**
With the default local work, tasks stay on this machine, while a goal is
committed, so a goal whose `scope_refs` names a local task points at
something a fresh clone can't find; `validate` and `doctor` report it as an
error. Remove the task from `scope_refs`, or use shared work
(`mdkg init --work shared`) when goals should list their tasks. A known
issue in 0.7.5.

**`mdkg install --undo` leaves the graph worktree behind.** Undo puts back
the files install changed, but not the `.gitignore` entry `/.worktrees/`,
the `.worktrees/graph` worktree or the `mdkg-graph` branch that install
created; `--dry-run` doesn't mention the `.gitignore` entry either. To
remove them by hand, first check that `mdkg-graph` holds no graph commits
`main` lacks (`git log main..mdkg-graph`), and merge any it does. Then run
`git worktree remove .worktrees/graph` and `git branch -d mdkg-graph`
(which refuses an unmerged branch), and delete the `/.worktrees/` line
from `.gitignore`. A known issue in 0.7.5. These steps name `mdkg-graph`,
the branch 0.7.5 creates; for a graph on `mdkg-sync`, put `mdkg-sync` in
their place. 0.7.7 still leaves all three behind. From 0.7.6 on, new
graphs default to `refs/heads/mdkg-sync`, while existing `mdkg-graph`
graphs and a configured `mdkg.graph.ref` keep working, and from 0.7.7
`mdkg graph migrate-ref` moves a graph from `mdkg-graph` to `mdkg-sync`.
In a fresh clone, a graph branch is adopted through `mdkg install --setup
<local|personal|professional>`; `--setup professional` also needs
`--graph-remote <name>` when no graph remote is configured. In 0.7.7 it
adopts a local `mdkg-sync` first, otherwise a lone `mdkg-graph` or a
fetched `mdkg-sync` (local branches, plus branches fetched from the graph
remote for `personal` and `professional`), and stops until you set
`mdkg.graph.ref` when a local `mdkg-graph` sits beside an `mdkg-sync`, or
when both are fetched and neither is local. A plain `mdkg install` keeps
checkout mode ([Git and the graph
ref](/concepts/git-and-the-graph-ref/#installing-a-setup)).

**Graph commands refuse with `graph.migrating_ref`.** A `mdkg graph
migrate-ref` stopped partway, and its journal is still in
`<git common dir>/mdkg/graph/`. Run `mdkg graph migrate-ref` again: it
finishes the move from the journal. If the source or target branch moved
in between, or neither exists, it refuses and prints the steps to
reconcile by hand. `mdkg doctor` reports the unfinished migration. See
[Moving a graph to
`mdkg-sync`](/concepts/git-and-the-graph-ref/#moving-a-graph-to-mdkg-sync).

## Claims

**`claim` is refused with `coord.lease_held`.** Someone else holds the
task or path. The claim exits with code 5 and names the holder. Pick
other work, or wait for the lease to end: an ordinary lease lasts two
hours unless its holder renews it. `mdkg status` lists the leases, and
the holder can give one up early with `mdkg release <path>`. See
[claims and leases](/concepts/coordination/#claims-and-leases).

**`claim` is refused with `coord.held_by_session`.** The lease belongs
to another session of the same actor. Only that session renews or
releases it. See [claims and leases](/concepts/coordination/#claims-and-leases).

**`claim` is refused with `claim.template_body`.** The task still holds
the placeholder Overview and Requirements from the bundled task
template. Give it a body when you create it (`mdkg new task … --body-file
<file>`, or `--body-file -` to read standard input), or replace the
placeholders in the task's file (`mdkg show` prints its path), then claim
it.

## After an upgrade

**An older mdkg refuses the store.** A release that upgrades the
coordinator store saves a copy first, and older builds then refuse the
upgraded store. Replace every mdkg binary that shares the store. A
build from a source checkout upgrades an unmanaged store too, so keep
source builds off stores an installed older mdkg still uses. To go back,
`mdkg store snapshots` lists the copies and `mdkg store restore` brings
one back. From 0.7.7 to 0.7.6 (or 0.7.5), follow [Going back to
0.7.6](/start-here/release-status/#going-back-to-076); from 0.7.6 to
0.7.5, the changelog's [Upgrading from
0.7.5](/project/changelog/#upgrading-from-075); from 0.7.5 to 0.7.4,
follow [Going back to 0.7.4](#going-back-to-074). See the
[changelog](/project/changelog/).

**A read fails with `coord.store_failed`: "the coordinator store needs
an upgrade".** The store is older than this build, and a plain read such
as `status` or `list` never upgrades it. A writable command does, copying
it first, unless the store is managed or `MDKG_REFUSE_STORE_UPGRADE` is
set (`store.upgrade_refused`, below). Run one once every binary that
shares the store is ready for the new schema; the hint names one. See
[Upgrading from 0.7.6](/start-here/release-status/#upgrading-from-076).

**A command refuses with `store.upgrade_refused`.** The store is older
than this build, and this process won't upgrade it; it leaves the store
unchanged, and `mdkg doctor` still inspects it. The message names one of
two causes:

- **`MDKG_REFUSE_STORE_UPGRADE` is set** to something other than empty or
  `0`, so the process refuses even with `--allow-store-upgrade`. When
  every binary that shares the store is ready (services first), unset the
  variable and run a writable command, or restart the service that
  manages the store so its activation upgrades it.
- **The store is marked
  [`coordination.store.managed`](/reference/config-keys/#machine-local-settings)**
  and the command ran without `--allow-store-upgrade`: its host owns its
  upgrades. Restart the service that manages the store, or, once every
  binary that shares it is ready, pass `--allow-store-upgrade` to upgrade
  it yourself (mdkg copies it first).

**0.7.6 fails `context` commands with `config.invalid`.** The committed
`.mdkg/config.json` uses a 0.7.7 context key: a pin's `scopes` or
`priority`, or `agents_md_max_bytes`, `warn_bytes` or `repo` in
`context.session`. Run 0.7.7 on every machine that reads the graph, or,
with 0.7.7, unpin those pins and remove those keys. A store restore
doesn't undo it: it's in Git.

**mdkg 0.6 refuses the graph.** After `mdkg migrate`, 0.6.x refuses a
migrated graph rather than misread it. Upgrade every machine, CI job and
agent that runs `mdkg` in the repository together. See
[Migrating from 0.6](/upgrade/from-0-6/#before-you-start).

## Going back to 0.7.4

0.7.5 upgrades the coordinator store and registers a git merge driver
(`mdkg merge-driver node`) that 0.7.4 doesn't have. Going back takes
these steps, in order. The restore discards everything written to the
store since the upgrade, such as mail, entries and leases.

1. Stop every mdkg process that uses the store: agents, `mdkg serve` and
   MCP servers.
2. With 0.7.5, find this upgrade's copy of the store and restore it. The
   copy is named `coord.sqlite.pre-5+msg5-to-7+msg5.sqlite`, or has a
   numbered suffix. `restore` keeps the store it replaces as a copy too.

   ```sh
   mdkg store snapshots
   mdkg store restore <copy>
   ```

   Run nothing else with 0.7.5 here after this, git commits included
   while its hooks are installed: its next command upgrades the store
   again.
3. Remove the merge driver: its git config, and the two lines 0.7.5
   added to `.mdkg/.gitattributes`, `/work/*.md merge=mdkg-node` and the
   `# mdkg:` comment above it.

   ```sh
   git config --remove-section merge.mdkg-node
   ```

   If the file held nothing before 0.7.5 (0.7.5 created it), remove it
   with `git rm .mdkg/.gitattributes`. If it holds other lines, delete
   only those two and stage the file with `git add .mdkg/.gitattributes`.

4. Put 0.7.4 on `PATH` in place of 0.7.5, for everything that uses this
   repository.
5. With 0.7.4, run `mdkg install` to put back 0.7.4's git hooks, then
   commit the `.gitattributes` change. With mdkg's git hooks on, claim the
   file first, or the pre-commit hook refuses the commit:

   ```sh
   mdkg install
   mdkg claim .mdkg/.gitattributes
   git commit -m "Remove the 0.7.5 node merge driver"
   ```

6. `mdkg validate` passes and `mdkg doctor` reports no errors or
   warnings.

Don't use `mdkg install --undo` for this. It leaves the store as it is,
so 0.7.4 still refuses it, and it reverts what earlier installs set up
too: it removes `AGENTS.md`'s mdkg block (or the file), reverts
`.mdkg/config.json` and removes the git hooks, and leaves those changes
in the working tree.

## Agents

**An MCP tool fails with `mcp.no_actor` (0.7.6 and later) or
`mcp.cli_failed`: "couldn't resolve an actor for this worktree" (0.7.5).** `mdkg mcp` has no
folder-name fallback: outside an agent's worktree it needs an actor for
lease and mail tools. Put `--as <name>` before `mcp` in the server's
command, or set `MDKG_ACTOR` in its environment, then restart it. From
0.7.6, `mdkg install --mcp-actor <name>` writes `MDKG_ACTOR` into the MCP configs
it generates. See [who the server acts
as](/agents/mcp-tools/#who-the-server-acts-as). A known issue in 0.7.5.

**A strict read drops its own process's locks.** A host's wave-receipt
dry run that strictly reads a coordination store its process already has
open can drop that process's SQLite locks, and another process can then
checkpoint the store while the host still uses it. Run the dry run in a
fresh process with no connection to that store. A known issue in 0.7.5.

Each of these has its full answer in
[Troubleshooting and limits](/agents/running/troubleshooting/).

- **Hooks don't run.** Check `mdkg doctor` and that the
  `hooks:<harness>` projection is enabled.
- **An edit is denied.** Claim the path first, as the session's actor
  (`mdkg claim <path>`, or `--new` for a new file).
- **`run.login_required`.** The harness has no login to bill the turn
  to. Run its login command once: `claude auth login`, `codex login` or
  `opencode auth login`.
- **`run.branch_refused`.** A worker works only on its own branch
  (by default `agent/<agent>`). The launcher refuses a worker whose
  branch is detached or protected, or that a turn moved: switch its
  worktree back to its branch. With the graph in a checkout, the
  launcher also refuses to run from a checkout of `main`, which changes
  only through a reviewed merge: run `mdkg agents up` from the graph
  worktree (`.worktrees/graph`), as the error's hint says.
