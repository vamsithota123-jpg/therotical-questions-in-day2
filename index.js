
const express = require("express");
const cookieParser = require("cookie-parser");

const app = express();
app.use(express.json());
app.use(cookieParser());

const PORT = 3000;

const USER = {
  username: "admin",
  password: "admin123"
};

function basicAuth(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Basic ")) {
    return res.status(401).send("Authorization header missing");
  }

  const base64Credentials = authHeader.split(" ")[1];
  const decoded = Buffer.from(base64Credentials, "base64").toString("utf8");
  const [username, password] = decoded.split(":");

  if (username === USER.username && password === USER.password) {
    req.user = username;
    next();
  } else {
    res.status(401).send("Invalid credentials");
  }
}

function cookieAuth(req, res, next) {
  if (!req.cookies.auth) {
    return res.status(401).send("Unauthorized");
  }
  next();
}

app.post("/login", basicAuth, (req, res) => {
  res.cookie("auth", req.user, {
    httpOnly: true,
    maxAge: 60 * 60 * 1000
  });
  res.send("Login successful");
});

app.get("/dashboard", cookieAuth, (req, res) => {
  res.send("Welcome to Dashboard (Protected Route)");
});

app.post("/logout", (req, res) => {
  res.clearCookie("auth");
  res.send("Logged out successfully");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
