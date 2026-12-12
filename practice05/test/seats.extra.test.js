const test = require("node:test");
const assert = require("node:assert/strict");
const { createEventRegistry } = require("../src/store");
const { availableSeats } = require("../src/seats");

test("availableSeats: capacity не буває від'ємною", () => {
  const registry = createEventRegistry({ capacity: -1 });
  assert.equal(availableSeats(registry), 0);
});

test("availableSeats: обчислюється за основним списком, не за чергою", () => {
  const registry = createEventRegistry({ capacity: 4 });
  registry.registered.push({ email: "a@example.org" });
  registry.waitlist.push({ email: "b@example.org" });
  assert.equal(availableSeats(registry), 3);
});
