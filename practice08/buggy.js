// Навчальний приклад: невалідне початкове припущення
function findStudent(students, id) {
  return students.find(student => student.id === Number(id));
}
module.exports = { findStudent };
