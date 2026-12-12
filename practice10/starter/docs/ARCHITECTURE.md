# Архітектура library-service

## Призначення й структура
Навчальний Express API обліковує видачі книг, типізує штрафи та надсилає повідомлення. `src/server.js` створює app і відкриває порт 3000; `src/app.js` складає middleware, репозиторій, сервіс і маршрути. `routes/` адаптує HTTP, `services/` виконує сценарії, `fines/` обчислює тариф, `repositories/` надає доступ до даних, `notifications/` підписується на події й ізолює клієнт пошти, `utils/` містить дати/підписи; `vendor/` — наданий mail client.

## Перевірена схема модулів

```mermaid
flowchart LR
  Server[server.js] --> App[app.js]
  App --> Middleware[requestLog + authenticate]
  App --> LoansRoute[routes/loans.js]
  App --> ReadersRoute[routes/readers.js]
  App --> Service[services/loanService.js]
  Service --> Repo[repositories/index.js → MemoryRepository]
  Service --> Fine[fines/index.js → rules.js]
  Service --> Events[notifications/events.js]
  Events --> Email[emailNotifier.js → mailAdapter.js → vendor MailClient]
  Events --> Journal[fineJournal.js]
  Service --> Dates[utils/dates.js]
```

## Ключовий сценарій повернення
`POST /api/loans/:id/return` проходить `express.json` → `requestLog` → `authenticate` → `loansRouter` (`requireRole("librarian")`) → `loanService.returnLoan`. Сервіс знаходить позику й читача через repository, обчислює календарні дні через `daysBetween`, вибирає штраф через `fineFor(reader.type, overdueDays)`, зберігає копію позики з returnedAt/fine та емітить `loan:returned`. `emailNotifier` надсилає лист лише за додатного штрафу; `fineJournal` записує номер позики, читача, дні й суму. Послідовність перевірена API-тестом «повернення з простроченням 3 дні» та тестами нового журналу.

## Патерни з перевірними ознаками

| Патерн | Доказ у коді | Як додати варіант |
|---|---|---|
| Strategy | `fines/rules.js`: кожен тип — взаємозамінна функція; `fineFor` індексує за типом. | Додати функцію `guest` у таблицю і тип читача в seed. |
| Observer / event bus | `notifications/events.js` експортує `EventEmitter`; сервіс emits `loan:returned`, два listeners реагують окремо. | Новий listener підписати на подію в окремому модулі. |
| Chain of responsibility | Express middleware `requestLog`, `authenticate`, role-check route та error-handler передають `next`. | Додати middleware на потрібну межу маршруту. |
| Repository | `MemoryRepository` ховає `Map` і надає `findReader/findLoan/findLoans/saveLoan`. | Інша реалізація з тим самим інтерфейсом. |
| Adapter | `mailAdapter.notify` переводить локальне повідомлення в `MailClient.deliver`. | Створити нову обгортку для іншого зовнішнього сервісу. |
| Factory | `createRepository(kind, seed)`, `createLoanService(repo)`, `loansRouter(service)`. | Додати створення відповідного варіанту в фабрику з перевіркою інтерфейсу. |
| Singleton (модульний) | `events.js` експортує один спільний EventEmitter instance. | Імпортувати той самий модуль, не створюючи emitter у кожному запиті. |

`utils/labels.js` зі `switch` — звичайне умовне розгалуження, **не** Strategy: варіанти не передаються як взаємозамінні операції й виклик не делегується таблиці функцій.

> Причину, чому обрано ці архітектурні рішення, код не доводить; твердження про мотивацію були б припущеннями.
