# Dungeon Loot Splitter - Phase 4 (External Sync)

Phase 3's persistent app, now able to push its state to an external server and
load it back. State stays the single source of truth; the server is only a
storage boundary. Local localStorage persistence continues unchanged.

## Required file structure

```
/index.html
/css/style.css
/js/script.js
/images/validation.png
```

## IMPORTANT: set your studentId

In `js/script.js`:

```
const STUDENT_ID = "juntaoZhong";
```

- It is declared once and reused for both the route (`/save/STUDENT_ID`,
  `/load/STUDENT_ID`) and the JSON payload, so they can never mismatch.
- The assignment text says `firstnameLastinitial` but its example `philDuncan`
  is firstname + full last name. I used `juntaoZhong` to match the example
  pattern. Confirm the exact form your instructor expects and update this one
  constant if needed.

## IMPORTANT: HTTP endpoint vs HTTPS Pages (mixed content)

The endpoint is `http://goldtop.hopto.org` (plain HTTP). GitHub Pages serves over
HTTPS, and browsers block HTTP `fetch` calls from an HTTPS page. So Sync/Load will
likely fail on the live Pages URL.

For your two success screenshots, run the app locally over HTTP (e.g. VS Code
Live Server at `http://localhost:5500`) where the HTTP fetch is allowed. Test the
server first by opening: http://goldtop.hopto.org/load/test

## Endpoints and contracts

- POST `/save/STUDENT_ID` with body `{ studentId, state: { loot, partySize } }`.
  Success only when the response `status === "saved"`.
- GET `/load/STUDENT_ID`. Response is either
  `{ status: "loaded", studentId, state }` or `{ status: "empty", studentId }`.

## Lifecycle and architecture

- Mutation: change state -> `saveState()` -> `updateUI()`.
- External load: fetch -> verify each property -> assign -> `saveState()` ->
  `updateUI()`.
- `syncToServer()` is read-only: it does not mutate state, calculate, persist, or
  call `updateUI()`.
- `loadFromServer()` verifies the response (status, matching `studentId`, `state`
  with `loot` array and numeric `partySize`, each item by Phase 3 rules) before
  assigning anything. On failure, empty data, or a non-200 response, in-memory
  state is left unchanged. Server data is never written to localStorage before
  verified assignment.
- `updateUI()` stays pure rendering/calculation; it never touches storage or the
  network.

## Reflection (write this yourself - no AI)

The assignment requires the reflection `.docx` to be written without AI and to
reference your own debugging: a real variable and function name from your code
(e.g. `loot`, `partySize`, `loadFromServer`, `syncToServer`), a `console.log` you
personally used and what it showed about lifecycle order, and one incorrect
behavior you saw and how you fixed it. No reflection file is included here on
purpose - that part is yours to write.

## Submission checklist

- [ ] New GitHub repo (named LoopSplitter Phase 4) URL
- [ ] GitHub Pages deployment URL
- [ ] Screenshot of a successful server sync
- [ ] Screenshot of a successful server load
- [ ] Reflection statement as MS Word .docx (your own writing)
- [ ] `images/validation.png`, metatags, ADA, responsive layout intact
