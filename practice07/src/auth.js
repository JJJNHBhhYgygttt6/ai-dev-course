const crypto = require("node:crypto");
const { TOKEN_SECRET } = require("./config");

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(password), salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

function sign(payload) {
  if (!TOKEN_SECRET) throw new Error("TOKEN_SECRET не налаштовано");
  return crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("hex");
}

/** Токен має вигляд login.role.підпис */
function createToken(login, role) {
  const payload = `${login}.${role}`;
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token) {
  const parts = String(token).split(".");
  if (parts.length !== 3) return null;
  const [login, role, signature] = parts;
  const expected = sign(`${login}.${role}`);
  if (signature.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  return { login, role };
}

/** Проміжний обробник: пропускає лише запити з дійсним токеном */
function requireAuth(req, res, next) {
  const header = req.get("Authorization") || "";
  const user = verifyToken(header.replace(/^Bearer /, ""));
  if (!user) return res.status(401).json({ error: "Потрібна автентифікація" });
  req.user = user;
  next();
}

function login(db, loginName, password) {
  const user = db.prepare("SELECT login, password_hash, role FROM users WHERE login = ?").get(loginName);
  if (!user || typeof password !== "string") return null;
  const [saltHex, expectedHex] = user.password_hash.split(":");
  if (!saltHex || !expectedHex) return null;
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  return createToken(user.login, user.role);
}

module.exports = { hashPassword, createToken, verifyToken, requireAuth, login };
