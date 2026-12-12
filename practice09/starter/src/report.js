// Формування відомості успішності групи.

function average(grades) {
  if (grades.length === 0) return 0;
  return grades.reduce((sum, grade) => sum + grade, 0) / grades.length;
}

function gradeLabel(value) {
  if (value >= 4.5) return "відмінно";
  if (value >= 3.5) return "добре";
  if (value >= 2.5) return "задовільно";
  return "незадовільно";
}

function formatStudent(student, opts) {
  const value = average(student.grades);
  const name = opts && opts.short
    ? `${student.name.split(" ")[0]} ${student.name.split(" ")[1][0]}.`
    : student.name;
  const warning = value < 2.5 ? " [!]" : "";
  return {
    line: `${name} — ${value.toFixed(1)} (${gradeLabel(value)})${warning}`,
    value,
    needsAttention: value < 2.5,
  };
}

function renderStudents(students, opts) {
  const attention = [];
  let total = 0;
  const lines = students.map((student) => {
    const result = formatStudent(student, opts);
    total += result.value;
    if (result.needsAttention) attention.push(student.name);
    return result.line;
  });
  return { lines, attention, average: students.length ? total / students.length : 0 };
}

function buildReport(data, opts) {
  const report = renderStudents(data.students, opts);
  const attention = report.attention.length ? report.attention.join(", ") : "немає";
  return [
    "Відомість успішності",
    `Група: ${data.group}`,
    "------------------------------",
    ...report.lines,
    "------------------------------",
    `Середній бал групи: ${report.average.toFixed(1)} (${gradeLabel(report.average)})`,
    `Потребують уваги: ${attention}`,
    "",
  ].join("\n");
}

module.exports = { buildReport };
