// Input validation layer (v2 – after agentic review; fixes F1, F2, F4, F6)
const NAME_RE = /^[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі' -]{2,50}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EVENT_RE = /^EV\d{3}$/;
const TICKETS_RE = /^\d+$/;          // F1: whole numbers only ("2.5", "3abc" rejected)

function validateInput(raw) {
  raw = raw || {};
  const errors = [];
  const name = String(raw.name ?? "").trim();
  const email = String(raw.email ?? "").trim().toLowerCase();          // F2: case-insensitive identity
  const eventId = String(raw.eventId ?? "").trim().toUpperCase();
  const ticketsText = String(raw.tickets ?? "").trim();
  const tickets = TICKETS_RE.test(ticketsText) ? Number(ticketsText) : NaN;

  if (!NAME_RE.test(name)) errors.push("Name must be 2-50 letters (spaces, hyphen, apostrophe allowed).");
  if (email.length > 100 || !EMAIL_RE.test(email)) errors.push("Email address is not valid."); // F6: length cap
  if (!EVENT_RE.test(eventId)) errors.push("Event ID must look like EV123.");                  // F4: allow-list format
  if (!Number.isInteger(tickets) || tickets < 1 || tickets > 4) errors.push("Tickets must be a whole number from 1 to 4.");

  return { ok: errors.length === 0, errors, value: { name, email, eventId, tickets } };
}

if (typeof module !== "undefined") module.exports = { validateInput };
