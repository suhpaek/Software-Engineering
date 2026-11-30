// Common test suite runner. Same test-cases.json is executed against
//   - the code-based implementation (direct module calls)  : node tests/run-tests.js code
//   - the low-code Node-RED flow (real HTTP calls)          : node tests/run-tests.js lowcode http://127.0.0.1:1880
const path = require("path");
const fs = require("fs");
const cases = require("./test-cases.json");
const target = process.argv[2] || "code";
const base = process.argv[3] || "http://127.0.0.1:1880";

async function runCode(tc) {
  delete require.cache[require.resolve("../src/registration")];
  const { createState } = require("../src/data");
  const { register } = require("../src/registration");
  const state = createState();
  let r;
  for (const s of tc.steps) r = register(state, s);
  return r;
}

async function runLowCode(tc) {
  await fetch(base + "/api/reset", { method: "POST" });
  let r;
  for (const s of tc.steps) {
    const res = await fetch(base + "/api/register", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s)
    });
    r = await res.json();
  }
  return r;
}

function check(exp, r) {
  if (!r || r.status !== exp.status) return false;
  if (exp.code && r.code !== exp.code) return false;
  if (exp.remaining !== undefined && r.remaining !== exp.remaining) return false;
  if (exp.error && !(r.errors || []).includes(exp.error)) return false;
  if (exp.errorCount !== undefined && (r.errors || []).length !== exp.errorCount) return false;
  return true;
}

(async () => {
  const out = [];
  for (const tc of cases) {
    let r;
    try { r = target === "code" ? await runCode(tc) : await runLowCode(tc); }
    catch (e) { r = { status: "ERROR", errors: [String(e.message)] }; }
    const pass = check(tc.expect, r);
    out.push({ id: tc.id, title: tc.title, pass, observed: r });
    console.log(`${tc.id} ${pass ? "PASS" : "FAIL"}  ${tc.title}\n      observed: ${JSON.stringify(r)}`);
  }
  const passed = out.filter(o => o.pass).length;
  console.log(`\n${target}: ${passed}/${out.length} passed`);
  const file = path.join(__dirname, `results-${target}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 2));
})();
