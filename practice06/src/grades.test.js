const { average, toFivePoint, applyLatePenalty, finalGrade } = require("./grades");

describe("average(scores)", () => {
  test("обчислює середнє звичайних чисел", () => expect(average([80, 100])).toBe(90));
  test("для порожнього масиву повертає 0", () => expect(average([])).toBe(0));
  test("для аргументу не-масиву кидає TypeError", () => expect(() => average("80,90")).toThrow(TypeError));
});

describe("toFivePoint(score)", () => {
  test.each([[0, 2], [59, 2], [60, 3], [74, 3], [75, 4], [89, 4], [90, 5], [100, 5]])(
    "межа %i перетворюється на %i", (score, expected) => expect(toFivePoint(score)).toBe(expected),
  );
  test.each([-1, 101, NaN, Infinity, "90"])("для некоректного бала %p кидає RangeError", (score) => {
    expect(() => toFivePoint(score)).toThrow(RangeError);
  });
});

describe("applyLatePenalty(score, daysLate)", () => {
  test.each([[80, 0, 80], [80, 1, 75], [80, 3, 65], [80, 4, 65], [10, 3, 0]])(
    "для %i балів і %i днів повертає %i", (score, daysLate, expected) => expect(applyLatePenalty(score, daysLate)).toBe(expected),
  );
  test.each([-1, 1.5, NaN, Infinity])("для некоректної кількості днів %p кидає RangeError", (days) => {
    expect(() => applyLatePenalty(80, days)).toThrow(RangeError);
  });
});

describe("finalGrade(thematicGrades)", () => {
  test("округлює середнє 3,5 за математичними правилами", () => expect(finalGrade([3, 4])).toBe(4));
  test("округлює середнє 3,4 униз", () => expect(finalGrade([3, 3, 4])).toBe(3));
  test.each([[], null, "4,5"])("для порожнього або не-масиву %p кидає Error", (grades) => {
    expect(() => finalGrade(grades)).toThrow(Error);
  });
  test.each([1, 6, 2.5, NaN])("для тематичної оцінки %p кидає RangeError", (grade) => {
    expect(() => finalGrade([grade])).toThrow(RangeError);
  });
});
