const request = require("supertest");
const { createApp } = require("../src/app");
const { createStore } = require("../src/store");

const originalPassword = process.env.ADMIN_PASSWORD;
const originalWebhook = process.env.WEBHOOK_URL;
const originalFetch = global.fetch;
let store;
let app;
beforeEach(() => {
  process.env.ADMIN_PASSWORD = "test-only-password";
  delete process.env.WEBHOOK_URL;
  store = createStore();
  app = createApp({ store });
});
afterEach(() => {
  if (originalPassword === undefined) delete process.env.ADMIN_PASSWORD;
  else process.env.ADMIN_PASSWORD = originalPassword;
  if (originalWebhook === undefined) delete process.env.WEBHOOK_URL;
  else process.env.WEBHOOK_URL = originalWebhook;
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

async function adminToken() {
  const res = await request(app).post("/api/admin/login").send({ password: "test-only-password" });
  return res.body.token;
}

test("пароль береться з env, токен є криптографічно випадковим", async () => {
  const token = await adminToken();
  expect(token).toMatch(/^[a-f0-9]{64}$/);
});

test("невірний пароль відхиляється", async () => {
  const res = await request(app).post("/api/admin/login").send({ password: "wrong" });
  expect(res.status).toBe(401);
});

test("CSV export вимагає токен адміністратора", async () => {
  expect((await request(app).get("/api/admin/export.csv")).status).toBe(401);
});

test("CSV коректно екранує лапки, коми й захищає формулу", async () => {
  await request(app).post("/api/feedback").send({ lessonId: "L1", rating: 2, comment: '=2+2, "quoted"' });
  const token = await adminToken();
  const res = await request(app).get("/api/admin/export.csv").set("Authorization", `Bearer ${token}`);
  expect(res.status).toBe(200);
  expect(res.text).toContain("lessonId,rating,comment,createdAt");
  expect(res.text).toMatch(/L1,2,"'=2\+2, ""quoted""",\d{4}-\d{2}-\d{2}T/);
});

test("оцінки 1 і 5 приймаються; оцінки поза межами відхиляються", async () => {
  for (const rating of [1, 5]) {
    expect((await request(app).post("/api/feedback").send({ lessonId: "L1", rating })).status).toBe(201);
  }
  for (const rating of [0, 6]) {
    expect((await request(app).post("/api/feedback").send({ lessonId: "L1", rating })).status).toBe(400);
  }
});

test("збережені відгуки та журнали не містять IP/User-Agent", async () => {
  const log = jest.spyOn(console, "log").mockImplementation(() => {});
  const res = await request(app).post("/api/feedback").set("User-Agent", "private-agent").send({ lessonId: "L1", rating: 4 });
  expect(res.status).toBe(201);
  expect(store.all()[0]).toEqual({ lessonId: "L1", rating: 4, comment: "", createdAt: expect.any(String) });
  expect(log).not.toHaveBeenCalled();
});

test("збій вебхука не скасовує збереження відгуку", async () => {
  process.env.WEBHOOK_URL = "https://example.invalid/hook";
  global.fetch = jest.fn().mockRejectedValue(new Error("network down"));
  const res = await request(app).post("/api/feedback").send({ lessonId: "L1", rating: 1 });
  expect(res.status).toBe(201);
  expect(store.all()).toHaveLength(1);
  expect(global.fetch).toHaveBeenCalledWith(process.env.WEBHOOK_URL, expect.objectContaining({ method: "POST" }));
  const payload = JSON.parse(global.fetch.mock.calls[0][1].body);
  expect(payload).toEqual({ lessonId: "L1", rating: 1, createdAt: expect.any(String) });
});

test("помилка сховища не розкриває stack клієнту", async () => {
  app = createApp({ store: { all: () => [], add: async () => { throw new Error("disk full"); } } });
  const res = await request(app).post("/api/feedback").send({ lessonId: "L1", rating: 3 });
  expect(res.status).toBe(500);
  expect(res.body).toEqual({ error: "Внутрішня помилка сервера" });
  expect(JSON.stringify(res.body)).not.toContain("stack");
});
