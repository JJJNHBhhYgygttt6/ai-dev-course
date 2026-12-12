const crypto = require("node:crypto");

function constantTimeEqual(left, right) {
  const leftDigest = crypto.createHash("sha256").update(String(left)).digest();
  const rightDigest = crypto.createHash("sha256").update(String(right)).digest();
  return crypto.timingSafeEqual(leftDigest, rightDigest);
}

function csvField(value) {
  let text = String(value ?? "");
  if (/^[\t\r\n ]*[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function toCsvRow(values) {
  return values.map(csvField).join(",");
}

function adminRoutes(app, store) {
  const tokens = new Set();

  app.post("/api/admin/login", (req, res) => {
    const configuredPassword = process.env.ADMIN_PASSWORD;
    const password = req.body?.password;
    if (typeof configuredPassword !== "string" || typeof password !== "string"
      || !constantTimeEqual(password, configuredPassword)) {
      return res.status(401).json({ error: "Невірний пароль" });
    }
    const token = crypto.randomBytes(32).toString("hex");
    tokens.add(token);
    return res.json({ token });
  });

  app.get("/api/admin/export.csv", (req, res) => {
    const authorization = req.get("Authorization") || "";
    const match = authorization.match(/^Bearer ([a-f0-9]{64})$/);
    const supplied = match?.[1] || "";
    const authorized = [...tokens].some((token) => constantTimeEqual(supplied, token));
    if (!authorized) return res.status(401).json({ error: "Потрібен токен адміністратора" });

    const rows = store.all().map((feedback) => toCsvRow([
      feedback.lessonId, feedback.rating, feedback.comment, feedback.createdAt,
    ]));
    return res.type("text/csv; charset=utf-8")
      .send(["lessonId,rating,comment,createdAt", ...rows].join("\r\n"));
  });
}

function notifyLowRating(feedback) {
  const url = process.env.WEBHOOK_URL;
  if (!url) return;
  try {
    const response = fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId: feedback.lessonId, rating: feedback.rating, createdAt: feedback.createdAt }),
    });
    Promise.resolve(response).catch(() => {});
  } catch {
    // Notification failure must not change the result of storing feedback.
  }
}

module.exports = { adminRoutes, notifyLowRating, toCsvRow };
