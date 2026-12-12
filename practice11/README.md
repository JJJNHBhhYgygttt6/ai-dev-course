# Study Group helpers

Невеликий CommonJS-модуль для роботи зі студентськими списками.

## Встановлення
Потрібен Node.js 20 або новіший. Залежностей npm немає.

## API
- `longestWord(text)` — найдовша послідовність Unicode-літер/цифр; при нічиїй повертає першу.
- `uniqueEmails(students)` — унікальні непорожні email у нижньому регістрі, порядок першої появи.
- `calculateAverageGrade(scores)` — середнє до десятих; порожній масив дає 0.
- `formatStudentName(fullName)` — прізвище та до двох ініціалів.
- `groupAverage(students, groupCode)` — середнє оцінок групи або `null`, якщо оцінок немає.
- `StudyGroup` — `addStudent`, `averageScore`, `topStudents`.

## Перевірка
У папці `02 - Автодоповнення та контекст`: `npm test`.

## Обмеження
Цей README описує поточний локальний код. Його сигнатури треба звірити з оригінальним SPEC зі стартового ZIP, якого поки немає у локальній теці.
