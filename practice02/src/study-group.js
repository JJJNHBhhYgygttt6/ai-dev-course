const { calculateAverageGrade } = require("./students");

class StudyGroup {
  constructor(code, year) {
    this.code = code;
    this.year = year;
    this.students = [];
  }

  addStudent(student) {
    if (student.groupCode !== this.code) throw new Error("Здобувач належить до іншої групи");
    if (this.students.some((item) => item.id === student.id)) throw new Error("Здобувача вже додано");
    this.students.push(student);
  }

  averageScore() {
    return calculateAverageGrade(this.students.flatMap((student) => student.scores || []));
  }

  topStudents(n) {
    const average = (student) => calculateAverageGrade(student.scores || []);
    return [...this.students].sort((a, b) => average(b) - average(a) || a.fullName.localeCompare(b.fullName, "uk")).slice(0, n);
  }
}

module.exports = { StudyGroup };
