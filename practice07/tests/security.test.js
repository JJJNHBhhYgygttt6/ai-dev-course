const request = require("supertest");
const { createApp } = require("../src/app");
const { createDb } = require("../src/db");
const data = require("../fixtures/seed.json");
const edgeData = require("../fixtures/edge-cases.json");

let app;
let db;
let dbClosed;
beforeEach(() => {
  db = createDb(data);
  app = createApp(db);
  dbClosed = false;
});
afterEach(() => { if (!dbClosed) db.close(); });

test("сторінка 1 містить п’ять записів", async () => {
  const res = await request(app).get("/api/students?page=1");
  expect(res.status).toBe(200);
  expect(res.body).toHaveLength(5);
});

test("сторінка з номером поза контрактом повертає 400", async () => {
  expect((await request(app).get("/api/students?page=0")).status).toBe(400);
});

test("остання неповна сторінка повертає решту записів", async () => {
  const res = await request(app).get("/api/students?page=2");
  expect(res.body).toHaveLength(2);
});

test("SQL-метасимволи пошуку обробляються як звичайний текст", async () => {
  const res = await request(app).get("/api/students/search").query({ name: "' OR 1=1 --" });
  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

test("HTML-картка екранує ім’я і позначає відсутність оцінок", async () => {
  db.prepare("UPDATE students SET name = ? WHERE id = ?").run("<script>alert(1)</script>", 7);
  const res = await request(app).get("/api/students/7/card");
  expect(res.status).toBe(200);
  expect(res.text).toContain("&lt;script&gt;");
  expect(res.text).not.toContain("<script>");
  expect(res.text).toContain("оцінок немає");
});

test("роль student не може видаляти студента", async () => {
  const login = await request(app).post("/api/login").send({ login: "student", password: "student-pass" });
  const res = await request(app).delete("/api/students/1").set("Authorization", `Bearer ${login.body.token}`);
  expect(res.status).toBe(403);
});

test("без токена видалення повертає 401", async () => {
  expect((await request(app).delete("/api/students/1")).status).toBe(401);
});

test("роль teacher може видалити студента", async () => {
  const login = await request(app).post("/api/login").send({ login: "teacher", password: "teacher-pass" });
  const res = await request(app).delete("/api/students/1").set("Authorization", `Bearer ${login.body.token}`);
  expect(res.status).toBe(204);
});

test("картка студента без оцінок повертає null та пояснення", async () => {
  const average = await request(app).get("/api/students/7/average");
  const card = await request(app).get("/api/students/7/card");
  expect(average.body).toEqual({ average: null });
  expect(card.text).toContain("оцінок немає");
});

test("внутрішня помилка не розкриває стек клієнту", async () => {
  db.close();
  dbClosed = true;
  const res = await request(app).get("/api/students/1/average");
  expect(res.status).toBe(500);
  expect(res.body.stack).toBeUndefined();
});

test("синтетичні крайові дані: апостроф і % шукаються буквально, HTML екрановано", async () => {
  const edgeDb = createDb(edgeData);
  const edgeApp = createApp(edgeDb);
  try {
    const apostrophe = await request(edgeApp).get("/api/students/search").query({ name: "'Ніл" });
    const percent = await request(edgeApp).get("/api/students/search").query({ name: "%" });
    const card = await request(edgeApp).get("/api/students/2/card");
    expect(apostrophe.body.map((student) => student.id)).toEqual([1]);
    expect(percent.body.map((student) => student.id)).toEqual([3]);
    expect(card.text).toContain("&lt;script&gt;");
    expect(card.text).not.toContain("<script>");
  } finally {
    edgeDb.close();
  }
});
