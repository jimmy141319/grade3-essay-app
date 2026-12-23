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

Candidate fingerprint: `sprout4-candidate-20261223-j`. The parent area preloads this value as
unconfirmed and the matching runtime changes it to confirmed; same-origin QA can also read it from
`window.sproutCandidate4`. An older page cannot crash the new app when its marker is absent. The
visible status is separate from the hidden legacy target, so an older app can no longer replace the
new page's unconfirmed message with its own fingerprint. This identifies the runnable files; it does
not prove that the restricted family
trial Site has been updated or passed device testing. `plus.js?v=11` and `app.js?v=21` separate
this candidate from prior cached assets.

Candidate j discards an older failed pending set only when an explicit new review has already read a
different confirmed revision for that same question. The independently corrected current wrong can
then be removed once. A wrong saved after review starts still changes the revision and remains
protected, while ambiguous writes with the same revision keep their retry safeguards.

Candidate i refreshes a wrong answer's persistent revision only when the learner explicitly starts
a new review. A newer wrong saved before that review can therefore be corrected once, while an
answer saved by another page after the review starts remains protected from the older page. The
record still uses the exact `{id}` schema, and delayed retry safeguards from candidate h remain.

Candidate h keeps a small persistent per-question revision beside the unchanged `{id}` wrong-answer
record. A page remembers the revision it actually saw, so a delayed correction removes only that
version; a later confirmed wrong answer from another tab changes the revision and survives the old
page's retry. Legacy `{id}` records without a revision still work, and a new wrong answer upgrades
them without changing their bytes. Revision read/write failures remain explicit and retryable.

Candidate g fixes both ownership-marker storage boundaries found by independent QA. A per-answer
revision fence is confirmed before the existing weekly wrong-answer record is accepted. A transient
owner read stays retryable, while a newer answer from another tab changes the fence before an old tab
can remove anything. If the owner marker itself cannot be written, the learner sees the existing
unsaved warning and the old tab cannot delete the newer wrong answer. The stored wrong-answer record
retains the existing exact `{id}` schema; no prior question IDs or family data are changed.

Candidate f fixes the successful-write/readback-failure edge case found by independent QA. A short-
lived ownership marker now distinguishes this tab's actually persisted weekly wrong answer from a
newer wrong answer written by another tab. If the learner later answers independently correctly,
retry removes only the confirmed record owned by the failed readback; a newer cross-tab record and
malformed data remain untouched. The stored wrong-answer record keeps its existing exact schema.
`plus.js?v=7` and `app.js?v=17` separate this fix from candidate e.

Candidate e fixes the pending-write edge case found by independent QA. If a weekly wrong-answer
write was refused and the learner later answers that same item independently correctly, the stale
pending set is now cancelled before retry. Retrying storage can no longer resurrect that already
resolved wrong answer. Wrong-then-correct, hint and skip paths still retain the item for later review,
and malformed stored records remain untouched. `plus.js?v=6` and `app.js?v=16` separate this fix from
candidate d.

Candidate d adds stable IDs and browser-local wrong-answer review for the selected week's natural
science, mathematics and listening shortcuts. A wrong answer is saved immediately, remains tied to
the same question when questions are reordered, and is removed only after an independent correct
answer. Review mode does not create a completion record or award stars. Failed writes and removals
remain visible and can be retried from the existing save controls. `plus.js?v=5`, `school.js?v=5`,
`agenda.js?v=2` and `app.js?v=15` keep this candidate separate from earlier cached assets.

The 2026-12-22 P1 follow-up guards both the classroom-notebook shortcut and the normal English-unit
entry against older, missing or non-callable English modules. Its update screen retries unconfirmed
learning-record writes and does not expose reload until those writes are confirmed. The natural,
English and application asset query versions were advanced together to avoid reusing the prior URLs.

The follow-up hardens the six existing non-priority subject menus against malformed historical
best-score values. Only integer scores from one through three are rendered; invalid raw values remain
untouched and cannot trigger an oversized star-string error or blank the subject menu. The g4more
asset URL is advanced with the change.

The 2026-12-23 record-schema follow-up accepts only real canonical Taipei civil dates in persisted
learning records (`YYYY/M/D`). Impossible or malformed dates now fail closed, keep their original
bytes untouched, and cannot add stars or change the next-task choice. The application asset URL is
advanced with this validation change.

The date-format compatibility follow-up no longer derives stored learning dates from locale display
text. It produces explicit Asia/Taipei Gregorian numeric parts and normalizes them to `YYYY/M/D`.
Every pending learning record and its exact serialized bytes are validated before any event key is
written; an invalid producer result therefore remains visibly pending and cannot make the confirmed
log unreadable. The application asset URL is advanced with this producer/write guard.

The pending-date recovery follow-up keeps the original completion timestamp beside each unsaved
in-memory attempt. If the Taipei date formatter later recovers, only that pending attempt's day is
rebuilt from its original timestamp before validation. The retry day is never substituted, later
valid attempts can leave the queue, and no persisted historical bytes are changed. The application
asset URL is advanced with this recovery change.
