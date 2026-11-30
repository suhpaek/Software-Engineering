// User-facing output layer (v2 – F3 fix: DOM text nodes only, no HTML string sinks)
function el(tag, text) { const e = document.createElement(tag); if (text !== undefined) e.textContent = String(text); return e; }

function renderResult(box, result) {
  box.replaceChildren();
  if (result.status === "CONFIRMED") {
    box.className = "result ok";
    box.append(el("b", "Confirmed! "),
      document.createTextNode(result.name + ", your code is "), el("code", result.code),
      document.createTextNode(" (" + result.tickets + " ticket(s)). Seats left: " + result.remaining));
  } else {
    box.className = "result err";
    const ul = el("ul");
    result.errors.forEach(msg => ul.append(el("li", msg)));
    box.append(el("b", "Rejected:"), ul);
  }
}

function renderEvents(tbody, state) {
  tbody.replaceChildren(...Object.values(state.events).map(e => {
    const tr = el("tr");
    tr.append(el("td", e.id), el("td", e.title), el("td", (e.capacity - e.registered) + " / " + e.capacity));
    return tr;
  }));
}
