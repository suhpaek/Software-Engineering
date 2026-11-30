# CampusEvents – Event Registration (Assignment #06, Software Engineering)

Author: Zhenissova Aruzhan, ID 24B031782 · AI assistant: Claude (Anthropic, Opus 5.5, Cowork) · Fictional data only.

## Feature
Register a student for a campus event: name, email, event ID, tickets (1–4).
Rules: valid name (2–50 letters), valid email (≤100 chars, case-insensitive), event ID format EV123 and must exist,
whole-number tickets 1–4, not more than remaining seats, one registration per email per event.
Output: `CONFIRMED` + code `EV102-0001` + remaining seats, or `REJECTED` + list of error messages.

## A) Code-based (HTML + JavaScript, no dependencies)
```
app/index.html          UI (form + events table)
app/src/data.js         fictional seed data + in-memory state
app/src/validation.js   input validation layer
app/src/registration.js core business logic
app/src/view.js         user-facing output (DOM, textContent only)
app/tests/test-cases.json  14 shared test cases
app/tests/run-tests.js     runner for both implementations
```
Run UI: `cd app && python3 -m http.server 8080` → open http://127.0.0.1:8080/index.html
Run tests: `node tests/run-tests.js code`

## B) Low-code (Node-RED 4.1, free/open source)
```
lowcode/flows.json      Node-RED flow export (import via Menu → Import)
lowcode/build-flow.js   script that generated the export (documentation of every node/rule)
lowcode/form.html       HTML of the template node
```
Run: `npm install node-red@4` then `npx node-red -u userdir flows.json` → editor http://127.0.0.1:1880, form http://127.0.0.1:1880/form
Tests: `node tests/run-tests.js lowcode http://127.0.0.1:1880`
Note: `POST /api/reset` is a TEST HOOK that reloads sample data; it must not exist in production.

## Results
Code v1: 11/14 · Code v2 (after review fixes): 14/14 · Low-code: 14/14.
