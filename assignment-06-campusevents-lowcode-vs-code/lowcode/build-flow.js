// Generates the Node-RED flow export (flows.json). Every node below is a standard
// built-in visual node (http in, change, switch, template, inject, http response);
// business rules are written as JSONata expressions inside those nodes – no Function (JS) node is used.
const fs = require("fs");
const TAB = "tab_reg";
let y = 0;
const nodes = [{ id: TAB, type: "tab", label: "CampusEvents – Registration (low-code)" }];
const add = (n) => { nodes.push({ z: TAB, ...n }); return n.id; };
const rule = (p, to, pt = "msg") => ({ t: "set", p, pt, to, tot: "jsonata" });

const SEED = `{"EV101":{"id":"EV101","title":"Intro to Robotics Workshop","capacity":30,"registered":28},
"EV102":{"id":"EV102","title":"Hackathon Kickoff","capacity":50,"registered":0},
"EV103":{"id":"EV103","title":"Career Talk: Junior Developer Path","capacity":10,"registered":10}}`;

// ---- seed / reset -------------------------------------------------------
add({ id: "inj_seed", type: "inject", name: "On deploy: load sample data", once: true, onceDelay: 0.1, repeat: "", props: [], x: 180, y: 60, wires: [["chg_seed"]] });
add({ id: "http_reset", type: "http in", name: "POST /api/reset (test hook)", url: "/api/reset", method: "post", x: 180, y: 110, wires: [["chg_seed"]] });
add({ id: "chg_seed", type: "change", name: "Seed sample data", rules: [
  rule("events", SEED, "flow"), rule("registrations", "[]", "flow"), rule("counters", "{}", "flow"),
  rule("payload", `{"status":"RESET"}`) ], x: 450, y: 85, wires: [["resp_reset"]] });
add({ id: "resp_reset", type: "http response", name: "", statusCode: "", headers: {}, x: 650, y: 85, wires: [] });

// ---- register ------------------------------------------------------------
add({ id: "http_reg", type: "http in", name: "POST /api/register", url: "/api/register", method: "post", x: 150, y: 220, wires: [["chg_norm"]] });

add({ id: "chg_norm", type: "change", name: "1. Normalize input", rules: [ rule("form",
`{
 "name": $exists(payload.name) ? $trim($string(payload.name)) : "",
 "email": $exists(payload.email) ? $lowercase($trim($string(payload.email))) : "",
 "eventId": $exists(payload.eventId) ? $uppercase($trim($string(payload.eventId))) : "",
 "ticketsText": $exists(payload.tickets) ? $trim($string(payload.tickets)) : ""
}`) ], x: 360, y: 220, wires: [["chg_val"]] });

add({ id: "chg_val", type: "change", name: "2. Validate (rules)", rules: [ rule("errors",
`(
 $f := form; $e := [];
 $e := $contains($f.name, /^[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі' -]{2,50}$/) ? $e : $append($e, "Name must be 2-50 letters (spaces, hyphen, apostrophe allowed).");
 $e := ($length($f.email) <= 100 and $contains($f.email, /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/)) ? $e : $append($e, "Email address is not valid.");
 $e := $contains($f.eventId, /^EV\\d{3}$/) ? $e : $append($e, "Event ID must look like EV123.");
 $e := ($contains($f.ticketsText, /^\\d+$/) ? ($number($f.ticketsText) >= 1 and $number($f.ticketsText) <= 4) : false) ? $e : $append($e, "Tickets must be a whole number from 1 to 4.");
 $e
)`), rule("form.tickets", `$contains(form.ticketsText, /^\\d+$/) ? $number(form.ticketsText) : null`) ],
  x: 560, y: 220, wires: [["sw_valid"]] });

add({ id: "sw_valid", type: "switch", name: "Input valid?", property: "$count(errors) = 0", propertyType: "jsonata",
  rules: [{ t: "true" }, { t: "else" }], checkall: "false", outputs: 2, x: 750, y: 220, wires: [["chg_lookup"], ["chg_rej"]] });

add({ id: "chg_lookup", type: "change", name: "3. Look up event", rules: [ rule("ev", `$lookup($flowContext("events"), form.eventId)`) ],
  x: 170, y: 340, wires: [["sw_exists"]] });

add({ id: "sw_exists", type: "switch", name: "Event exists?", property: "$exists(ev)", propertyType: "jsonata",
  rules: [{ t: "true" }, { t: "else" }], checkall: "false", outputs: 2, x: 360, y: 340, wires: [["sw_dup"], ["chg_noevent"]] });
add({ id: "chg_noevent", type: "change", name: "Error: unknown event", rules: [ rule("errors", `["Event " & form.eventId & " does not exist."]`) ],
  x: 380, y: 400, wires: [["chg_rej"]] });

add({ id: "sw_dup", type: "switch", name: "Already registered?", property:
  `($f := form; $count($flowContext("registrations")[eventId = $f.eventId and email = $f.email]) > 0)`, propertyType: "jsonata",
  rules: [{ t: "true" }, { t: "else" }], checkall: "false", outputs: 2, x: 560, y: 340, wires: [["chg_dup"], ["sw_seats"]] });
add({ id: "chg_dup", type: "change", name: "Error: duplicate", rules: [ rule("errors", `["This email is already registered for " & form.eventId & "."]`) ],
  x: 580, y: 400, wires: [["chg_rej"]] });

add({ id: "sw_seats", type: "switch", name: "Enough seats?", property: "form.tickets <= ev.capacity - ev.registered", propertyType: "jsonata",
  rules: [{ t: "true" }, { t: "else" }], checkall: "false", outputs: 2, x: 760, y: 340, wires: [["chg_commit"], ["chg_seats"]] });
add({ id: "chg_seats", type: "change", name: "Error: not enough seats", rules: [ rule("errors", `["Not enough seats: " & $string(ev.capacity - ev.registered) & " left."]`) ],
  x: 790, y: 400, wires: [["chg_rej"]] });

add({ id: "chg_commit", type: "change", name: "4. Save registration", rules: [
  rule("n", `($c := $lookup($flowContext("counters"), form.eventId); $exists($c) ? $c + 1 : 1)`),
  rule("counters", `$merge([$flowContext("counters"), {form.eventId: n}])`, "flow"),
  rule("code", `form.eventId & "-" & $pad($string(n), -4, "0")`),
  rule("events", `$merge([$flowContext("events"), {form.eventId: $merge([ev, {"registered": ev.registered + form.tickets}])}])`, "flow"),
  rule("registrations", `$append($flowContext("registrations"), [{"code": code, "name": form.name, "email": form.email, "eventId": form.eventId, "tickets": form.tickets}])`, "flow"),
  rule("payload", `{"status":"CONFIRMED","code":code,"name":form.name,"eventId":form.eventId,"tickets":form.tickets,"remaining": ev.capacity - ev.registered - form.tickets}`)
  ], x: 990, y: 340, wires: [["resp_reg"]] });

add({ id: "chg_rej", type: "change", name: "5. Build rejection", rules: [ rule("payload", `{"status":"REJECTED","errors":errors}`) ],
  x: 1000, y: 260, wires: [["resp_reg"]] });
add({ id: "resp_reg", type: "http response", name: "JSON response", statusCode: "", headers: { "content-type": "application/json" }, x: 1200, y: 300, wires: [] });

// ---- simple form page (template node) --------------------------------------
add({ id: "http_form", type: "http in", name: "GET /form", url: "/form", method: "get", x: 130, y: 500, wires: [["tpl_form"]] });
add({ id: "tpl_form", type: "template", name: "Registration form (HTML template)", field: "payload", fieldType: "msg", format: "html", syntax: "plain", output: "str",
  template: fs.readFileSync(__dirname + "/form.html", "utf8"), x: 380, y: 500, wires: [["resp_form"]] });
add({ id: "resp_form", type: "http response", name: "", statusCode: "", headers: { "content-type": "text/html; charset=utf-8" }, x: 620, y: 500, wires: [] });

fs.writeFileSync(__dirname + "/flows.json", JSON.stringify(nodes, null, 2));
console.log("nodes:", nodes.length - 1);
