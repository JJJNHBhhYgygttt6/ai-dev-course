/** Перетворює час доби у форматі ГГ:ХХ на кількість хвилин від опівночі.
 * @param {string} hhmm Час у 24-годинному форматі ГГ:ХХ.
 * @returns {number} Кількість хвилин від початку доби.
 * @throws {RangeError} Якщо рядок не відповідає формату часу.
 * @example toMinutes("08:30") // 510
 */
function toMinutes(hhmm) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm);
  if (!m) throw new RangeError(`Некоректний час: ${hhmm}`);
  return Number(m[1]) * 60 + Number(m[2]);
}

/** Перетворює хвилини від початку доби на час у форматі ГГ:ХХ.
 * @param {number} minutes Кількість хвилин від опівночі.
 * @returns {string} Час з двома цифрами години та хвилини.
 * @throws {RangeError} Якщо число хвилин не може бути форматоване як валідний час.
 * @example formatTime(510) // "08:30"
 */
function formatTime(minutes) {
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

module.exports = { toMinutes, formatTime };
