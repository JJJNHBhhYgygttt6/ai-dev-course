// Ілюстративна відповідь на нечіткий запит (самостійний приклад, не результат Copilot).
function register(registrations, eventId, participant, capacity) {
  const eventRegistrations = registrations.filter((item) => item.eventId === eventId);
  if (eventRegistrations.length >= capacity) return { success: false, reason: "full" };
  const registration = { eventId, ...participant };
  registrations.push(registration);
  return { success: true, registration };
}

module.exports = { register };
