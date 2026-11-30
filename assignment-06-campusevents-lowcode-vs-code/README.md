# CampusEvents – Event Registration (Assignment #06, Software Engineering)

Author: Zhenissova Aruzhan, ID 24B031782, practice Thursday 14:00–17:00 · AI assistant: Claude (Anthropic, Opus 5.5, Cowork) · Fictional data only.

## Feature
Register a student for a campus event: name, email, event ID, tickets (1–4).
Rules: valid name (2–50 letters), valid email (≤100 chars, case-insensitive), event ID format EV123 and must exist,
whole-number tickets 1–4, not more than remaining seats, one registration per email per event.
Output: `CONFIRMED` + code `EV102-0001` + remaining seats, or `REJECTED` + list of error messages.

## Folder structure
```
index.html               code-based UI (form + events table)
src/data.js              fictional seed data + in-memory state
src/validation.js        input validation layer
src/registration.js      core business logic
src/view.js              user-facing output (DOM, textContent only)
tests/test-cases.json    14 shared test cases (both implementations)
tests/run-tests.js       test runner (target: code | lowcode)
lowcode/flows.json       Node-RED flow export (Menu → Import)
lowcode/form.html        HTML of the Node-RED template node
lowcode/build-flow.js    script that generated the flow (documents every node/rule)
baseline_v1_src/         preserved first AI-generated version (before review)
evidence/                test outputs v1/v2/low-code, DAST/SAST/SCA logs, timelog
```

## A) Code-based (HTML + JavaScript, no dependencies)
Run UI: `python3 -m http.server 8080` → open http://127.0.0.1:8080/index.html
Run tests: `node tests/run-tests.js code`

## B) Low-code (Node-RED 4.1, free/open source)
```
npm install node-red@4
mkdir userdir && cp lowcode/flows.json userdir/
npx node-red -u userdir flows.json
```
Editor: http://127.0.0.1:1880 · form: http://127.0.0.1:1880/form
Tests: `node tests/run-tests.js lowcode http://127.0.0.1:1880`
Note: `POST /api/reset` is a TEST HOOK that reloads sample data; remove it before any real deployment.

## Results
Code v1 (baseline): 11/14 · Code v2 (after agentic-review fixes): 14/14 · Low-code: 14/14.
Release decision: **Ready with conditions** (see report PDF).
