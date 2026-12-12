const { toMinutes } = require("./time");
const { overlaps } = require("./slots");

const MAX_BOOKING_HOURS = Number(process.env.MAX_BOOKING_HOURS) || 4;
const MIN_CANCEL_HOURS = 2;

/** Опис аудиторії, для якої можна створювати бронювання.
 * @typedef {object} Room
 * @property {string} id Ідентифікатор аудиторії.
 * @property {string} name Назва аудиторії.
 * @property {number} seats Кількість місць.
 * @property {string} opens Початок роботи у форматі ГГ:ХХ.
 * @property {string} closes Завершення роботи у форматі ГГ:ХХ.
 */

/** Збережене бронювання аудиторії.
 * @typedef {object} Booking
 * @property {number} id Ідентифікатор бронювання.
 * @property {string} roomId Ідентифікатор аудиторії.
 * @property {string} date Дата у форматі РРРР-ММ-ДД.
 * @property {string} from Початок у форматі ГГ:ХХ.
 * @property {string} to Завершення у форматі ГГ:ХХ.
 * @property {string} who Ім’я особи, що бронює.
 */

/** Створює HTTP-помилку з безпечним для клієнта повідомленням.
 * @param {number} status Код HTTP-відповіді.
 * @param {string} message Текст помилки.
 * @returns {Error} Помилка з полями status та expose.
 */
function httpError(status, message) {
  return Object.assign(new Error(message), { status, expose: true });
}

/** Створює сервіс бронювань із окремим in-memory списком записів.
 * @param {Array.<Room>} rooms Доступні аудиторії.
 * @returns {object} Методи перегляду, створення та скасування бронювань.
 */
function createBookingService(rooms) {
  const bookings = [];
  let nextId = 1;

  /** Повертає аудиторію за ідентифікатором або формує 404.
   * @param {string} id Ідентифікатор аудиторії.
   * @returns {Room} Знайдена аудиторія.
   * @throws {Error} Якщо аудиторії немає у списку.
   */
  function findRoom(id) {
    const room = rooms.find((r) => r.id === id);
    if (!room) throw httpError(404, "Аудиторію не знайдено");
    return room;
  }

  return {
    list(roomId, date) {
      findRoom(roomId);
      return bookings.filter((b) => b.roomId === roomId && b.date === date);
    },

    create({ roomId, date, from, to, who }) {
      const room = findRoom(roomId);
      const span = { start: toMinutes(from), end: toMinutes(to) };
      if (span.end <= span.start) throw httpError(400, "Кінець має бути пізніше за початок");
      if (span.start < toMinutes(room.opens) || span.end > toMinutes(room.closes)) {
        throw httpError(400, "Аудиторія в цей час зачинена");
      }
      if (span.end - span.start > MAX_BOOKING_HOURS * 60) throw httpError(400, "Занадто довге бронювання");
      const clash = this.list(roomId, date).find((b) => overlaps(span, { start: toMinutes(b.from), end: toMinutes(b.to) }));
      if (clash) throw httpError(409, `Перетин із бронюванням #${clash.id}`);
      const booking = { id: nextId++, roomId, date, from, to, who };
      bookings.push(booking);
      return booking;
    },

    // Бронювання можна скасувати не пізніше ніж за 2 години до початку (CHANGELOG 1.2.0).
    cancel(id, now = new Date()) {
      const booking = bookings.find((b) => b.id === id);
      if (!booking) throw httpError(404, "Бронювання не знайдено");
      const startsAt = new Date(`${booking.date}T${booking.from}:00`);
      if ((startsAt.getTime() - now.getTime()) / 3_600_000 < MIN_CANCEL_HOURS) throw httpError(409, "Скасувати вже неможливо");
      bookings.splice(bookings.indexOf(booking), 1);
    },

    rooms: findRoom,
  };
}

module.exports = { createBookingService, MAX_BOOKING_HOURS, MIN_CANCEL_HOURS };
