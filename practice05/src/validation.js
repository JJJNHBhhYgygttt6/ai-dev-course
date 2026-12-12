function validateParticipant(participant) {
  const email = typeof participant?.email === "string" ? participant.email.trim().toLowerCase() : "";
  const at = email.indexOf("@");
  if (at <= 0 || at !== email.lastIndexOf("@") || !email.slice(at + 1).includes(".")) {
    throw new TypeError("Некоректна електронна пошта");
  }
  const fullName = typeof participant.fullName === "string" ? participant.fullName.trim() : "";
  if (!fullName) throw new TypeError("Вкажіть ПІБ");
  return { ...participant, email, fullName };
}

module.exports = { validateParticipant };
