const Database = require("better-sqlite3");
const bcrypt = require("bcrypt");

const db = new Database("app.db");

// Debug (đặt SAU khi db đã được tạo)
console.log("DB TYPE:", typeof db);
console.log("DB KEYS:", Object.keys(db || {}));
console.log("DB PREPARE:", typeof db.prepare);

// Tạo bảng
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);
`);

// Tạo user mẫu nếu chưa có
const username = "admin";
const exists = db.prepare("SELECT 1 FROM users WHERE username=?").get(username);

if (!exists) {
  const passwordHash = bcrypt.hashSync("123456", 10);
  db.prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)").run(username, passwordHash);
  console.log("Created sample user: admin / 123456");
}

module.exports = db;
