function normalizeEmail(email) {
  if (typeof email !== "string") throw new TypeError("Некоректна електронна пошта");
  const normalized = email.trim().toLowerCase();
  const at = normalized.indexOf("@");
  if (at <= 0 || at !== normalized.lastIndexOf("@") || !normalized.slice(at + 1).includes(".")) {
    throw new TypeError("Некоректна електронна пошта");
  }
  return normalized;
}

function registerParticipant(registry, participant, now = new Date()) {
  const email = normalizeEmail(participant?.email);
  const fullName = typeof participant?.fullName === "string" ? participant.fullName.trim() : "";
  if (!fullName) throw new TypeError("Вкажіть ПІБ");
  if (new Date(now).getTime() >= new Date(registry.event.registrationClosesAt).getTime()) {
    throw new Error("Реєстрацію закрито");
  }
  if ([...registry.registered, ...registry.waitlist].some((item) => normalizeEmail(item.email) === email)) {
    throw new Error("Учасник уже зареєстрований");
  }

  const normalized = { ...participant, email, fullName };
  if (registry.registered.length < registry.event.capacity) {
    registry.registered.push(normalized);
    return { status: "registered" };
  }
  registry.waitlist.push(normalized);
  return { status: "waitlisted", position: registry.waitlist.length };
}

function cancelRegistration(registry, email) {
  const normalizedEmail = normalizeEmail(email);
  const registeredIndex = registry.registered.findIndex((item) => normalizeEmail(item.email) === normalizedEmail);
  if (registeredIndex >= 0) {
    registry.registered.splice(registeredIndex, 1);
    const promoted = registry.waitlist.shift() || null;
    if (promoted) registry.registered.push(promoted);
    return { promoted };
  }
  const waitlistIndex = registry.waitlist.findIndex((item) => normalizeEmail(item.email) === normalizedEmail);
  if (waitlistIndex >= 0) {
    registry.waitlist.splice(waitlistIndex, 1);
    return { promoted: null };
  }
  throw new Error("Учасника не знайдено");
}

module.exports = { registerParticipant, cancelRegistration };
