// Core business logic (v1 – first AI-generated draft)
if (typeof require !== "undefined" && typeof validateInput === "undefined") {
  var { validateInput } = require("./validation");
}

function register(state, raw) {
  const v = validateInput(raw);
  if (!v.ok) return { status: "REJECTED", errors: v.errors };
  const { name, email, eventId, tickets } = v.value;

  const ev = state.events[eventId];
  if (!ev) return { status: "REJECTED", errors: ["Event " + eventId + " does not exist."] };

  const dup = state.registrations.find(r => r.eventId === eventId && r.email === email);
  if (dup) return { status: "REJECTED", errors: ["This email is already registered for " + eventId + "."] };

  const remaining = ev.capacity - ev.registered;
  if (tickets > remaining) {
    return { status: "REJECTED", errors: ["Not enough seats: " + remaining + " left."] };
  }

  ev.registered += tickets;
  state.counters[eventId] = (state.counters[eventId] || 0) + 1;
  const code = eventId + "-" + String(state.counters[eventId]).padStart(4, "0");
  state.registrations.push({ code, name, email, eventId, tickets });
  return { status: "CONFIRMED", code, name, eventId, tickets, remaining: ev.capacity - ev.registered };
}

if (typeof module !== "undefined") module.exports = { register };
