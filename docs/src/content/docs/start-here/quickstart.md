---
title: Quickstart
description: Start a graph in a Git repository, then create, claim and finish one task.
---

You need mdkg [installed](/start-here/install/).

In a Git repository on `main` with at least one commit and no `.mdkg/`
yet (on another branch, first run `git config mdkg.mainRef <branch>`),
start the graph once:

```sh
mdkg init --work local
git add -- .mdkg/
git commit -m "Start the mdkg graph" -- .mdkg/
```

Then make a task, claim it, do it and finish it. These lines are safe to
run again: `--request-id` makes a rerun find the same task.

```sh
printf '# Overview\n\nRun git --version.\n' |
  mdkg new task "Check the Git version" --status todo --body-file - --request-id check-git
mdkg claim "Check the Git version"
git --version
mdkg done "Check the Git version"
mdkg show "Check the Git version"
```

## What each step does

- **`mdkg init --work local`** starts the graph. In the working tree it
  writes only inside `.mdkg/`: the config, a setup guide, one skill and a
  `.gitattributes` that gives node files mdkg's merge driver. It also
  registers that driver in the repository's Git config
  (`merge.mdkg-node.driver`), and says so.
  `--work local` keeps tasks on this machine, beside the store;
  `--work shared` commits them with the graph instead
  ([where work lives](/concepts/two-planes/#where-work-lives-local-or-shared)).
- **`git add` and `git commit`** commit the graph, and nothing else.
  `mdkg doctor` checks the setup at any point: the build, `PATH`, Git,
  the config, the graph, the store, the skill mirrors, MCP, agents and
  hooks. Commit before `mdkg config show` or `mdkg entry`, which read the
  committed config.
- **`mdkg new task`** creates a task, ready to work on (`todo`).
  `--body-file -` gives it a body from standard input, and
  `--request-id` makes a rerun find this task instead of making another.
- **`mdkg claim`** takes a lease on the task, so no one else takes it. It
  refuses a task whose body is still the template's placeholders.
- **`git --version`** stands in for the work itself.
- **`mdkg done`** records the task's final state and releases its lease.
- **`mdkg show`** prints the task's record, which now shows it `done`.

Commands take an id, a unique prefix of one, or words from the title
([ids and handles](/concepts/ids-and-handles/)).

## Next

- [Connect an agent](/agents/connect/): Claude Code, Codex or OpenCode.
- [Concepts](/concepts/two-planes/): the two planes, claims and mail.
- [Troubleshooting](/start-here/troubleshooting/), if a step didn't work.
