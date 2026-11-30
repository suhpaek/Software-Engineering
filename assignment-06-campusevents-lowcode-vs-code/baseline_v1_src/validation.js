// Input validation layer (v1 – first AI-generated draft)
const NAME_RE = /^[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі' -]{2,50}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateInput(raw) {
  const errors = [];
  const name = String(raw.name || "").trim();
  const email = String(raw.email || "").trim();
  const eventId = String(raw.eventId || "").trim().toUpperCase();
  const tickets = parseInt(raw.tickets, 10);

  if (!NAME_RE.test(name)) errors.push("Name must be 2-50 letters (spaces, hyphen, apostrophe allowed).");
  if (!EMAIL_RE.test(email)) errors.push("Email address is not valid.");
  if (!eventId) errors.push("Event is required.");
  if (isNaN(tickets) || tickets < 1 || tickets > 4) errors.push("Tickets must be a whole number from 1 to 4.");

  return { ok: errors.length === 0, errors, value: { name, email, eventId, tickets } };
}

if (typeof module !== "undefined") module.exports = { validateInput };
