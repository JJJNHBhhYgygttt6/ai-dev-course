const fs = require("node:fs");
const path = require("node:path");

// Повертає список групи з файлу data/roster.txt (одне ім’я на рядок).
function readRoster() {
  return fs.readFileSync(path.join(__dirname, "..", "..", "data", "roster.txt"), "utf8").split(/\r?\n/).filter(Boolean);
}
module.exports = { readRoster };
