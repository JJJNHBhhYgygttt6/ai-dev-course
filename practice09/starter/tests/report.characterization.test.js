const { buildReport } = require("../src/report");
const fixture = require("./fixtures/group.json");

test("характеризація: повна відомість", () => {
  expect(buildReport(fixture)).toMatchSnapshot();
});

test("характеризація: скорочена відомість", () => {
  expect(buildReport(fixture, { short: true })).toMatchSnapshot();
});

test("характеризація: порожня група", () => {
  expect(buildReport({ group: "Порожня", students: [] })).toMatchSnapshot();
});

test("характеризація: студент без оцінок", () => {
  expect(buildReport({ group: "Тест", students: [{ name: "Нуль Оцінок", grades: [] }] })).toMatchSnapshot();
});

test.each([4.5, 3.5, 2.5])( "характеризація: межа шкали %s", (grade) => {
  expect(buildReport({ group: "Межа", students: [{ name: "Тест Межа", grades: [grade] }] })).toMatchSnapshot();
});

test.each([undefined, null, {}])( "характеризація: opts=%s не вмикає скорочений режим", (opts) => {
  expect(buildReport({ group: "Опції", students: [{ name: "Повне Ім'я", grades: [4] }] }, opts)).toMatchSnapshot();
});
