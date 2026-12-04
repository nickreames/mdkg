---
title: Finding severity and the close gate
description: The four finding severities, which ones stop a node from closing, why any other word blocks like major, and the coordination.close.blocking_severity setting.
---

A finding on a node's ledger carries a severity: `blocker`, `major`,
`minor` or `info`. `mdkg entry add --kind finding`, `mdkg entry finding`
and the `review_finding` MCP tool take it with `--severity` (or a
`severity` field). A finding recorded without one counts as `major`.
`mdkg entry list --severity <word>` shows only the entries of that
severity.

## Which findings block a close

`mdkg done` refuses to close a node while an open finding blocks it
(`entry.gate_failed`, exit 5), and `mdkg entry gate` reports the same
failure (exit 2). By default a finding blocks when it is `blocker` or
`major`, or has no severity. `minor` and `info` findings don't block at the
default.

```console
$ mdkg entry gate task-01a22424-159d-7501-b1b9-9b394ac5107c
gate fails at faf8af6ba2dfce6c43db8da10a967ced22b4cb69
  fails: condition 1 findings_open (F1)
    hint: fix them and have them verified, or have a coordinator record a residual
error entry.gate_failed: task-01a22424-159d-7501-b1b9-9b394ac5107c's gate fails at faf8af6ba2dfce6c43db8da10a967ced22b4cb69: 1 failing condition
  hint: settle each listed failure, then run `done` (or the gate) again
```

The report goes to standard output, and the last two lines, the
diagnostic, to standard error.

A blocking finding keeps blocking once it is fixed, until the fix is
verified. A person or the node's coordinator can instead accept it as a
residual (`mdkg entry residual`).

## Any other word blocks like `major`

A severity outside the four, such as `high` or `critical`, blocks exactly
as `major` does, at the default and at every setting below. The word must
still be lower case: a severity like `Major` is refused when the finding
is recorded (`entry.bad_op`). Ledgers written by earlier builds are read
as they are, never rewritten, so an old `high` finding now blocks too.

## Setting the threshold

The graph's committed `coordination.close.blocking_severity` sets the
lowest severity that blocks. It takes `"major"` (the default), `"minor"` or
`"info"`, so it can only add severities to what blocks: `blocker`, `major`
and unknown words block at every value. `blocker` is not a value, since it
would let a `major` finding through. `mdkg config set` refuses any other
value, and `mdkg validate` and `mdkg doctor` report one written into the
config by hand.

```sh
mdkg config set coordination.close.blocking_severity minor
```

`config set` commits the change. The gate reads the setting from the
committed config when it runs, never from a message.
