const request = require("supertest");
const { createApp } = require("../src/app");
const { client } = require("../src/notifications/mailAdapter");
const { getJournal, clearJournal } = require("../src/notifications/fineJournal");
const { fineFor } = require("../src/fines");
const { readerTypeLabel } = require("../src/utils/labels");

const LIB = { "X-Token": "t-librarian" };
let app;
beforeEach(() => {
  app = createApp();
  client.outbox.length = 0;
  clearJournal();
});
async function issue(readerId, date = "2026-09-01") {
  return (await request(app).post("/api/loans").set(LIB).send({ readerId, bookId: 10, date })).body;
}

test("guest: штраф 10 грн за день", () => {
  expect(fineFor("guest", 3)).toBe(30);
});
test("guest: межа штрафу 200 грн", () => {
  expect(fineFor("guest", 40)).toBe(200);
});
test("guest має підпис «Гість»", () => {
  expect(readerTypeLabel("guest")).toBe("Гість");
});
test("повернення guest через API нараховує його тариф", async () => {
  const loan = await issue(4);
  const res = await request(app).post(`/api/loans/${loan.id}/return`).set(LIB).send({ date: "2026-09-18" });
  expect(res.status).toBe(200);
  expect(res.body.fine).toBe(30);
});
test("повернення зі штрафом додається до журналу подій", async () => {
  const loan = await issue(1);
  await request(app).post(`/api/loans/${loan.id}/return`).set(LIB).send({ date: "2026-09-18" });
  expect(getJournal()).toEqual([{ loanId: loan.id, readerId: 1, overdueDays: 3, fine: 15 }]);
});
test("своєчасне повернення не додається до журналу штрафів", async () => {
  const loan = await issue(1);
  await request(app).post(`/api/loans/${loan.id}/return`).set(LIB).send({ date: "2026-09-15" });
  expect(getJournal()).toEqual([]);
});
