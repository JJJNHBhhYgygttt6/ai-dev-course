function average(values) {
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length * 10) / 10 : null;
}
function summarizeScores(students) {
  const scores = students.flatMap(student => Array.isArray(student?.scores) ? student.scores : [])
    .filter(Number.isFinite);
  const candidates = students.flatMap(student => {
    const studentScores = Array.isArray(student?.scores) ? student.scores.filter(Number.isFinite) : [];
    const score = average(studentScores);
    return score === null ? [] : [{ name: student.fullName, average: score }];
  });
  candidates.sort((a, b) => b.average - a.average);
  return { average: average(scores), best: candidates[0] ?? null };
}
module.exports = { summarizeScores };
