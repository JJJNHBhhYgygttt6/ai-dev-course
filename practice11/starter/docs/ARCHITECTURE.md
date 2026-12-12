# Архітектура

## Контекст
Навчальний сервіс приймає запити клієнта API на перегляд і бронювання аудиторій. Відомості про аудиторії надходять із `data/rooms.json`; записи бронювань зберігаються в пам’яті процесу. Сервіс не реалізує автентифікацію.

## Компоненти

```mermaid
flowchart LR
  Client[Клієнт API] --> Express[src/app.js]
  Express --> BookingService[src/bookings.js]
  Express --> Slots[src/slots.js]
  Express --> RoomData[data/rooms.json]
  BookingService --> RoomData
  BookingService --> Time[src/time.js]
  BookingService --> Intervals[src/slots.js overlaps]
  Slots --> Time
  BookingService --> Memory[(масив у пам’яті)]
```

`src/server.js` запускає Express. `src/app.js` реєструє п’ять HTTP-маршрутів. `src/bookings.js` перевіряє аудиторію, час роботи, максимальну тривалість і конфлікти, а також змінює in-memory список. `src/slots.js` об’єднує інтервали та рахує вікна. `src/time.js` переводить `HH:MM` у хвилини й назад.

## POST /api/bookings

1. Express розбирає JSON.
2. Маршрут у `app.js` передає тіло до `service.create`.
3. Сервіс знаходить аудиторію, перетворює `from`/`to` на хвилини, перевіряє порядок меж, години роботи та ліміт тривалості.
4. Сервіс порівнює інтервал із бронюваннями тієї ж аудиторії й дати через `overlaps`.
5. За відсутності конфлікту додає запис до in-memory масиву та повертає його; HTTP маршрут відповідає 201.

Діаграма й маршрут перевірені за `require` у коді та `tests/api.test.js`.

## Архітектурні рішення

- [ADR 0001: in-memory сховище](adr/0001-in-memory-storage.md)
- [ADR 0002: напіввідкриті часові інтервали](adr/0002-half-open-intervals.md)
