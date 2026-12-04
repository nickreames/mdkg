---
title: mdkg documentation
description: Shared memory and traffic control for coding agents, in one Git repository.
---

mdkg is shared memory and traffic control for coding agents. It keeps
your project's goals and decisions as Markdown in Git, and lets Claude
Code, Codex, OpenCode and the people beside them see who is working on
what, so two of them don't take the same work.

Goals, decisions, designs, rules and skills live in `.mdkg/`, committed
with your code. Claims and leases, temporary statuses, mail and a
hash-linked log live in a SQLite store in the repository's git folder,
never committed. A claim takes a lease on a task, a file or a folder. An
ordinary lease lasts two hours by default, and `mdkg renew` extends it.
Paths the config shares can have several holders, and a lease taken in
an agent's session lasts until the session releases it or ends.

Nothing has to run in the background or be hosted: the `mdkg` CLI opens
the files and the store when a command needs them. One kernel answers
through four [interfaces](/concepts/interfaces/): the CLI, MCP (which
your agent's harness starts), a local HTTP API (`mdkg serve`) and the
`mdkg-api` Rust crate. The servers are optional.

mdkg is Pre-1.0, for macOS and Linux.

## Start here

1. [Install](/start-here/install/) the `mdkg` binary.
2. [Quickstart](/start-here/quickstart/): start a graph and finish one task.
3. [Connect an agent](/agents/connect/): Claude Code, Codex or OpenCode.

If something goes wrong, see [Troubleshooting](/start-here/troubleshooting/).
[Security and limits](/start-here/security/) says what mdkg keeps where,
and what it doesn't protect.

## Understand it

- [Interfaces](/concepts/interfaces/): the CLI, MCP, the local HTTP API and the Rust library, and how to reach each.
- [Two planes](/concepts/two-planes/): knowledge in Git, coordination in a local store.
- [Ids and handles](/concepts/ids-and-handles/): how nodes are named and found.
- [Claims, statuses and the log](/concepts/coordination/): who is editing what, and how work settles.
- [Agents, channels and mail](/concepts/agents/).
- [Search, graph walks and packs](/concepts/search-and-packs/).
- [Git and the graph ref](/concepts/git-and-the-graph-ref/).

## Look it up

- [Command reference](/reference/commands/), generated from `--help`.
- [MCP tools](/agents/mcp-tools/).
- [File format 0.7](/reference/format/), frozen for 0.7.
- [The local API](/reference/local-api/): `mdkg serve`.
- [Release status](/start-here/release-status/): what is stable and what isn't built yet.
- [Migrating from 0.6](/upgrade/from-0-6/), if you used the TypeScript mdkg.
- [Changelog](/project/changelog/).
