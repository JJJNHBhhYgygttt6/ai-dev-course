const lib = require("../src/library");

test("ISSUES #1: видача не змінює дату видачі", () => {
  const issuedAt = new Date(2026, 8, 10);
  const loan = lib.issueBook([], { id: "new-reader", card: "ZV-0456/26", active: true }, "book-1", issuedAt);
  expect(loan.issuedAt).toEqual(issuedAt);
  expect(loan.due).toEqual(new Date(2026, 8, 24));
  expect(issuedAt).toEqual(new Date(2026, 8, 10));
});

test("ISSUES #2: штраф рахується на межі місяців", () => {
  expect(lib.calculateFine(new Date(2026, 8, 28), new Date(2026, 9, 3))).toBe(25);
});

test("ISSUES #3: новий читач без позик може отримати книгу", () => {
  const loans = [];
  const loan = lib.issueBook(loans, { id: "first-time", card: "ZV-0456/26", active: true }, "book-1", new Date(2026, 8, 10));
  expect(loans).toContain(loan);
  expect(lib.canBorrow({ id: "another-new", active: true }, [])).toBe(true);
});

test("штраф обмежений 100 грн і день строку без штрафу", () => {
  expect(lib.calculateFine(new Date(2026, 8, 1), new Date(2026, 8, 21))).toBe(100);
  expect(lib.calculateFine(new Date(2026, 8, 1), new Date(2026, 8, 1))).toBe(0);
});

test("оновлення строку дозволяється один раз на 7 днів до кінця строку", () => {
  const loan = { due: new Date(2026, 8, 15), returnedAt: null, renewals: 0 };
  lib.renewLoan(loan, new Date(2026, 8, 14));
  expect(loan.due).toEqual(new Date(2026, 8, 22));
  expect(loan.renewals).toBe(1);
  expect(() => lib.renewLoan(loan, new Date(2026, 8, 16))).toThrow("лише один раз");
});

test("прострочену або повернену позику не можна поновити", () => {
  expect(() => lib.renewLoan({ due: new Date(2026, 8, 15), renewals: 0 }, new Date(2026, 8, 15))).toThrow("до його закінчення");
  expect(() => lib.renewLoan({ due: new Date(2026, 8, 20), returnedAt: new Date(2026, 8, 10), renewals: 0 }, new Date(2026, 8, 14))).toThrow("Повернену");
});
