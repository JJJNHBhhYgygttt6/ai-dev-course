/** Повертає студента за точним id або undefined, якщо його немає. */
function findStudent(students, id) {
  if (!Array.isArray(students)) throw new TypeError('students має бути масивом');
  return students.find(student => String(student.id) === String(id));
}
module.exports = { findStudent };
