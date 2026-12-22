# Site v5 development snapshot

This directory is an additive, non-deployed snapshot of the restricted Site v5 source at
`09e49bd5ee049258a9fd1dbb29326618cd770fd6`, plus the independently tested cumulative fixes
through 2026-12-22.

- `dist/` is the runnable static candidate.
- `tests/` contains simulated DOM, storage, audio-callback, calendar and compatibility regressions.
- This snapshot does not replace `grade4/index.html`, `main`, or the restricted family trial Site.
- It is not evidence of physical iPad, hardware audio, browser cache, or private-preview acceptance.
- Formal deployment still requires Jimmy's explicit approval.

Current build marker: `sprout4-20261222-asset-guard2`.

The 2026-12-22 P1 fix guards the classroom-notebook entry when an older English module is mixed
with the new application bundle. Instead of throwing `startNotebook is not a function` and showing
an empty learning area, the candidate preserves storage and presents a recoverable update screen.
