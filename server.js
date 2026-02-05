console.log("RUNNING:", __filename);
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");
const path = require("path");
const db = require("./db");


const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static("public"));

app.use(
  session({
    secret: "CHANGE_THIS_TO_A_RANDOM_SECRET",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,      // JS không đọc được cookie (chống XSS cơ bản)
      sameSite: "lax",     // giảm CSRF cơ bản
      // secure: true,     // bật khi chạy HTTPS
      maxAge: 1000 * 60 * 60, // 1 giờ
    },
  })
);

// Serve static html
app.get("/", (req, res) => res.redirect("/login"));

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "login.html"));
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = db.prepare("SELECT * FROM users WHERE username=?").get(username);
  if (!user) return res.status(401).send("Sai tài khoản hoặc mật khẩu");

  const ok = bcrypt.compareSync(password, user.password_hash);
  if (!ok) return res.status(401).send("Sai tài khoản hoặc mật khẩu");

  // lưu session
  req.session.userId = user.id;
  req.session.username = user.username;

  res.redirect("/dashboard");
});

function requireLogin(req, res, next) {
  if (!req.session.userId) return res.redirect("/login");
  next();
}

app.get("/dashboard", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "views", "dashboard.html"));
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
});

app.listen(3000, () => console.log("Server running: http://localhost:3000"));
