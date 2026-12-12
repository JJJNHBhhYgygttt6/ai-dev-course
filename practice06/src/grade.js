/** Середній бал, округлений до десятих; порожній список дає 0. */
function averageGrade(scores) {
  if (!Array.isArray(scores)) throw new TypeError('Очікується масив балів');
  if (scores.some(score => !Number.isInteger(score) || score < 0 || score > 100)) {
    throw new RangeError('Бали мають бути числами від 0 до 100');
  }
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length * 10) / 10;
}
module.exports = { averageGrade };

