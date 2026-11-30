// Fictional sample data only (no real students / events).
function seedEvents() {
  return {
    EV101: { id: "EV101", title: "Intro to Robotics Workshop", capacity: 30, registered: 28 },
    EV102: { id: "EV102", title: "Hackathon Kickoff", capacity: 50, registered: 0 },
    EV103: { id: "EV103", title: "Career Talk: Junior Developer Path", capacity: 10, registered: 10 }
  };
}

function createState() {
  return { events: seedEvents(), registrations: [], counters: {} };
}

if (typeof module !== "undefined") module.exports = { seedEvents, createState };
