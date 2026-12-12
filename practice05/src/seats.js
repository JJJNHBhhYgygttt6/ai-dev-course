function availableSeats(registry) {
  return Math.max(0, registry.event.capacity - registry.registered.length);
}

module.exports = { availableSeats };
