function uniqueEmails(students) {
  const seen = new Set();
  for (const student of students) {
    const email = typeof student.email === "string" ? student.email.trim().toLowerCase() : "";
    if (email) seen.add(email);
  }
  return [...seen];
}

function calculateAverageGrade(scores) {
  return scores.length ? Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 10) / 10 : 0;
}

function formatStudentName(fullName) {
  const [surname = "", ...givenNames] = String(fullName).trim().split(/\s+/).filter(Boolean);
  return [surname, ...givenNames.map((name) => `${Array.from(name)[0]}.`)].join(" ");
}

function groupAverage(students, groupCode) {
  const scores = students.filter((student) => student.groupCode === groupCode).flatMap((student) => student.scores || []);
  return scores.length ? calculateAverageGrade(scores) : null;
}

module.exports = { uniqueEmails, calculateAverageGrade, formatStudentName, groupAverage };
