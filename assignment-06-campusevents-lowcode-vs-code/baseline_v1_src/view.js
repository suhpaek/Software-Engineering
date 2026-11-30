// User-facing output layer (v1 – first AI-generated draft)
function renderResult(el, result) {
  if (result.status === "CONFIRMED") {
    el.className = "result ok";
    el.innerHTML = "<b>Confirmed!</b> " + result.name + ", your code is <code>" + result.code +
      "</code> (" + result.tickets + " ticket(s)). Seats left: " + result.remaining;
  } else {
    el.className = "result err";
    el.innerHTML = "<b>Rejected:</b><ul>" + result.errors.map(e => "<li>" + e + "</li>").join("") + "</ul>";
  }
}

function renderEvents(tbody, state) {
  tbody.innerHTML = Object.values(state.events).map(e =>
    "<tr><td>" + e.id + "</td><td>" + e.title + "</td><td>" + (e.capacity - e.registered) + " / " + e.capacity + "</td></tr>"
  ).join("");
}
