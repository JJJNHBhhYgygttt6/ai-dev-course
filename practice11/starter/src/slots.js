const { toMinutes, formatTime } = require("./time");

/** Часовий інтервал у хвилинах від початку доби.
 * @typedef {object} TimeInterval
 * @property {number} start Початок інтервалу у хвилинах.
 * @property {number} end Кінець інтервалу у хвилинах.
 */

/** Бронювання з часом початку й завершення.
 * @typedef {object} BookingInterval
 * @property {string} from Початок бронювання у форматі ГГ:ХХ.
 * @property {string} to Завершення бронювання у форматі ГГ:ХХ.
 */

/** Вільний часовий проміжок.
 * @typedef {object} FreeSlot
 * @property {string} from Початок проміжку у форматі ГГ:ХХ.
 * @property {string} to Завершення проміжку у форматі ГГ:ХХ.
 */

/** Перевіряє, чи перетинаються два напіввідкриті інтервали.
 * @param {TimeInterval} a Перший інтервал.
 * @param {TimeInterval} b Другий інтервал.
 * @returns {boolean} true, якщо інтервали мають спільний час.
 */
function overlaps(a, b) {
  return a.start < b.end && b.start < a.end;
}

/** Знаходить вільні інтервали потрібної мінімальної довжини в межах годин аудиторії.
 * Сортує бронювання, зливає перетини й дотичні інтервали, а потім проходить зайняті
 * ділянки курсором; злиття не допускає подвійного рахунку перекриттів.
 * Складність — O(n log n) через сортування; приклад із перекриттями перевірено в slots.test.js.
 * @param {Array.<BookingInterval>} bookings Бронювання аудиторії на одну дату.
 * @param {string} opens Початок роботи аудиторії у форматі ГГ:ХХ.
 * @param {string} closes Завершення роботи аудиторії у форматі ГГ:ХХ.
 * @param {number} minLength Мінімальна тривалість проміжку у хвилинах.
 * @returns {Array.<FreeSlot>} Вільні інтервали у форматі ГГ:ХХ.
 * @throws {RangeError} Якщо час у бронюванні або годинах роботи невалідний.
 * @example
 * findFreeSlots([{ from: "10:00", to: "11:00" }], "08:00", "12:00", 30)
 * // [{ from: "08:00", to: "10:00" }, { from: "11:00", to: "12:00" }]
 */
function findFreeSlots(bookings, opens, closes, minLength) {
  const busy = bookings
    .map((b) => ({ start: toMinutes(b.from), end: toMinutes(b.to) }))
    .sort((a, b) => a.start - b.start);
  const merged = [];
  for (const cur of busy) {
    const last = merged[merged.length - 1];
    // Об’єднуємо перекриття та дотичні відрізки в один зайнятий інтервал.
    if (last && cur.start <= last.end) last.end = Math.max(last.end, cur.end);
    else merged.push({ ...cur });
  }
  const free = [];
  let cursor = toMinutes(opens);
  for (const b of merged) {
    // Додаємо проміжок до наступного бронювання й пересуваємо курсор за ним.
    if (b.start - cursor >= minLength) free.push({ from: formatTime(cursor), to: formatTime(b.start) });
    cursor = Math.max(cursor, b.end);
  }
  const end = toMinutes(closes);
  if (end - cursor >= minLength) free.push({ from: formatTime(cursor), to: formatTime(end) });
  return free;
}

module.exports = { overlaps, findFreeSlots };
