# Site v5 development snapshot

This directory is an additive, non-deployed snapshot of the restricted Site v5 source at
`09e49bd5ee049258a9fd1dbb29326618cd770fd6`, plus the independently tested cumulative fixes
through 2026-12-22.

- `dist/` is the runnable static candidate.
- `tests/` contains simulated DOM, storage, audio-callback, calendar and compatibility regressions.
- This snapshot does not replace `grade4/index.html`, `main`, or the restricted family trial Site.
- It is not evidence of physical iPad, hardware audio, browser cache, or private-preview acceptance.
- Formal deployment still requires Jimmy's explicit approval.

Current build marker: `sprout4-20261222-asset-guard3`.

The 2026-12-22 P1 follow-up guards both the classroom-notebook shortcut and the normal English-unit
entry against older, missing or non-callable English modules. Its update screen retries unconfirmed
learning-record writes and does not expose reload until those writes are confirmed. The natural,
English and application asset query versions were advanced together to avoid reusing the prior URLs.
