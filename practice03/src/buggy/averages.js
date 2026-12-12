// Середній бал здобувача. Для здобувача без балів має повертати 0.
function averageOf(student) {
  const scores = Array.isArray(student?.scores) ? student.scores : [];
  if (scores.length === 0) return 0;
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}
module.exports = { averageOf };
