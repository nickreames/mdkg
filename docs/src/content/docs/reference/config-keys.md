---
title: Configuration keys
description: The settings mdkg 0.7.5 reads, with where each lives, its default, the values it takes and the page that explains it, plus the external lease authority's file.
---

mdkg reads settings from three places, merged in layers
([sources and precedence](/reference/format/#221-sources-and-precedence)):

- **Committed:** the graph's `.mdkg/config.json`, read from what is
  committed. Everyone who clones the repository gets it.
- **User:** `$XDG_CONFIG_HOME/mdkg/config.json`, else
  `~/.config/mdkg/config.json`. Yours, on this machine.
- **Machine-local:** `<git common dir>/mdkg/config.local.json`. This
  repository on this machine, shared by its worktrees.

`mdkg config show` prints the merged values and the layer each came from,
with sensitive values redacted. This page covers the settings mdkg reads
for you; the `affected` section, read only by mdkg's own repository check
runner, is left out.
`mdkg config set <key> <value>` changes one committed key and commits it;
it takes only keys this build knows, and refuses a value that `validate`
would. The defaults below are what `config show` prints in a fresh
0.7.5 graph, or the reader's default in the source where `config show`
prints none.

## Committed settings

### The graph and its work

- **`work.location`**: default `local` after `mdkg init`. `local` keeps work nodes on this machine; `git` (`init --work shared`) commits them. See [Where work lives](/concepts/two-planes/#where-work-lives-local-or-shared).
- **`work.status_enum`**: default `backlog`, `blocked`, `todo`, `progress`, `review`, `done`. See [File format](/reference/format/#21-other-config-keys).
- **`work.priority_min`, `work.priority_max`**: default `0`, `9`. See [File format](/reference/format/#21-other-config-keys).
- **`work.next.status_preference`**: default `progress`, `todo`, `review`, `blocked`, `backlog`. The order `mdkg next` prefers. See [File format](/reference/format/#21-other-config-keys).
- **`workspaces.<alias>`**: default one workspace, `root`, at `.`. `path`, `mdkg_dir`, `enabled`. See [File format](/reference/format/#21-other-config-keys).
- **`templates.root_path`, `templates.default_set`**: default `.mdkg/templates`, `default`. See [File format](/reference/format/#21-other-config-keys).
- **`index.tolerant`**: default `false`. See [File format](/reference/format/#21-other-config-keys).
- **`index.limits`**: default `max_files` 100000, `max_file_bytes` 8388608, `max_total_bytes` 536870912, `max_depth` 64. See [File format](/reference/format/#21-other-config-keys).
- **`sources.excerpt_budget`**: default `2000`. See [Extension keys](/reference/format/#8-extension-keys).
- **`sources.limits`**: default `max_file_bytes` 8388608, `max_target_bytes` 67108864, `max_files` 10000. See [Extension keys](/reference/format/#8-extension-keys).

### Projections and skills

- **`projections`**: default `[]` after `mdkg init`. The files `mdkg install` writes. From 0.7.5 through 0.7.7 a config without the key still gets the legacy list, and `install` warns `install.legacy_projections`. See [Connect an agent](/agents/connect/#projections).
- **`customization.skill_mirrors.targets`**: default `.agents/skills`, `.claude/skills`. See [Connect an agent](/agents/connect/#skills).

### Leases, mail and reviews

- **`coordination.leases.default`**: default `exclusive`. See [Claims and leases](/concepts/coordination/#claims-and-leases).
- **`coordination.leases.paths`**: default `[]`. `{"glob", "mode"}` entries, such as a lockfile in `shared` mode. See [Claims and leases](/concepts/coordination/#claims-and-leases).
- **`coordination.leases.scope`**: default `repository`. See [Claims and leases](/concepts/coordination/#claims-and-leases).
- **`coordination.leases.unleased`**: default `warn`. See [Claims and leases](/concepts/coordination/#claims-and-leases).
- **`coordination.messages.retention`**: default `purge_on_ack`. `purge_on_ack`, `ttl:<days>` or `durable`, for new messages. See [Reads that write](/agents/running/inspecting/#reads-that-write).
- **`coordination.messages.ack_grace_days`**: default `7`. 0 to 3650 days an acked body stays readable; 0 purges at the ack. See [Reads that write](/agents/running/inspecting/#reads-that-write).
- **`coordination.messages.human_hold_days`**: default `7`. 1 to 3650 days, counted from the send, that a `purge_on_ack` body is kept for a person who hasn't acked it. See [Reads that write](/agents/running/inspecting/#reads-that-write).
- **`coordination.messages.unknown_recipient`**: default `warn`. `warn` or `refuse` a send to a recipient nobody here answers to. `config set` doesn't know this key in 0.7.5 through 0.7.7: edit the committed JSON. See [`mdkg msg`](/reference/commands/mdkg-msg/).
- **`coordination.reviews.round_cap`**: default `2`. 1 to 100 code review rounds a node takes before a person's override; verification rounds don't count. See [`mdkg review`](/reference/commands/mdkg-review/).
- **`coordination.reviews.routing_mailboxes`**: default none. Agent mailbox names (not a person's or a role) that route review requests. See [Routing a review request](/agents/review-receipts/#routing-a-review-request-to-its-reviewer).
- **`coordination.close.blocking_severity`**: default `major`. `major`, `minor` or `info`: the lowest finding severity that blocks a close. See [Finding severity](/agents/finding-severity/).
- **`context.session`**: default none. The session context. Its pins change only through `mdkg context pin`, `unpin` and, from 0.7.7, `prune`; `context.session.max_bytes` and `context.session.command` take `config set`, and so, from 0.7.7, do `agents_md_max_bytes` (default 20480, 1024 to 1048576: the size limit of the whole AGENTS.md), `warn_bytes` (warns with `context.near_limit` above it; default 16384 or four fifths of `agents_md_max_bytes`, whichever is smaller) and `repo` (the name `repo:<name>` pins match). 0.7.6's `context` commands fail with `config.invalid` on a config that holds any of these three. See [Session context](/agents/running/accounts-and-environment/#session-context).
- **`coordination.lease_authority`**: ignored in the committed config, with a warning: a lease authority is configured per user ([below](#lease-authority)).

### Agents

- **`orchestration.branch`**: default `agent/{agent}`. Each worker's branch. See [Running agents](/agents/running/).
- **`orchestration.worktree`**: default `.worktrees/{agent}`. Each agent's worktree. See [Running agents](/agents/running/).
- **`orchestration.lease_requests.stale_after_minutes`**: default `15`. See [`mdkg lease`](/reference/commands/mdkg-lease/).
- **`coordination.agents.sync_lock_wait_s`**: default `30`. 0 to 600 seconds a starting supervisor waits for a graph writer that's mid-commit. `config set` doesn't know this key in 0.7.5 through 0.7.7: edit the committed JSON. See [Waking agents](/agents/running/waking/).
- **`agents.defaults.trigger`**: default `mail`. See [Waking agents](/agents/running/waking/).
- **`agents.defaults.shape`**: default `batch`, at most 20. See [Waking agents](/agents/running/waking/).
- **`agents.defaults.session`**: default `fresh-per-task`. `resume` keeps the last session. See [Waking agents](/agents/running/waking/).
- **`agents.defaults.retry`**: default `backoff`. `none` turns retries off. See [Waking agents](/agents/running/waking/).
- **`agents.defaults.loop_guard`**: default 10 turns in 3600 seconds. See [Waking agents](/agents/running/waking/).
- **`agents.defaults.auth`**: default `prefer: subscription`, `api_key_fallback: false`. See [Which account a turn bills](/agents/running/accounts-and-environment/#which-account-a-turn-bills).
- **`agents.defaults.timeout`, `budget`, `concurrency`**: default none. See [Waking agents](/agents/running/waking/).
- **`agents.<name>`**: one agent's settings over the defaults. See [Agent definitions](/agents/definitions/).

## User settings

These are read from your user config, never from the committed
`.mdkg/config.json`, so a commit can't change them for everyone. A
committed `run.wrapper` or `serve` value is ignored with a warning, and a
committed `coordination.trusted_callers` is ignored without one.
`serve.drain_grace_s` and `serve.limits` are also read from the
machine-local file, as their entries say.

- **`run.wrapper`**: default off. `command` (an argv) and `timeout_grace_ms`: an outside layer that runs each turn's harness. See [The launch wrapper](/agents/running/execution/#the-launch-wrapper-runwrapper).
- **`coordination.trusted_callers`**: default none. Programs, or folders of them, allowed to pass `--as-caller-pid`. See [Seams for software around mdkg](/reference/api-v1/#seams-for-software-around-mdkg).
- **`serve.listen`**: default none. A loopback address for `mdkg serve`; `--listen` wins over it. Ignored in the machine-local file. See [Settings](/reference/local-api/#settings).
- **`serve.drain_grace_s`**: default `120`. 0 to 3600 seconds; the machine-local value wins. See [Settings](/reference/local-api/#settings).
- **`serve.limits`**: default `body_bytes` 4194304, `connections` 256, `streams_per_machine` 32. The machine-local file can only lower them. See [Settings](/reference/local-api/#settings).

## Machine-local settings

- **`coordination.store.managed`**: default unset. `true` marks a store its host upgrades: a build then upgrades it only through the host's activation or with `--allow-store-upgrade`. `config set` doesn't write it; edit `config.local.json`. See [Changelog](/project/changelog/).

## Lease authority

An outside command can hold file and node leases in place of the local
store, so they hold across machines. It is configured per user and per
repository, never in the repository:

```text
$XDG_CONFIG_HOME/mdkg/lease-authority/<key>.json   (else ~/.config/mdkg/…)
```

`<key>` is the hex SHA-256 of the repository's Git common directory, as
an absolute path with links resolved
(`git rev-parse --path-format=absolute --git-common-dir`, then
`realpath`), with no trailing slash. The file holds:

```json
{"common_dir": "/abs/path/to/repo/.git", "command": ["/abs/path/authority"], "timeout_ms": 10000}
```

- `common_dir` must name this repository's common directory.
- `command` is an argv; its first word is an absolute path outside the
  repository.
- `timeout_ms` is 1 to 600000, 10000 by default.
- The file and the `mdkg/` and `lease-authority/` folders above it must be
  real (not links), owned by you, and not group- or world-writable.

`claim`, `release` and `renew` resolve the target locally, then ask the
authority; `done` and edits ask it whether the actor holds the node. It
fails closed: a file that breaks a rule, or a command that can't start,
times out or gives no valid answer, refuses with `coord.authority_failed`,
and nothing is granted locally. Roles and turns (`role:*`, `run:*`) are
never delegated to it.
