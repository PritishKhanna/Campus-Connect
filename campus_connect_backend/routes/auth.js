const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../db");

const allowedRoles = ["student", "company"];

router.post("/register", async (req, res, next) => {
  const { full_name, email, password, role = "student" } = req.body;
  if (!full_name || !email || !password) {
    return res.status(400).json({ message: "Full name, email and password are required." });
  }
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ message: "Only student and company self-registration is allowed." });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ message: "Password must contain at least 8 characters." });
  }

  const connection = await pool.getConnection();
  try {
    const [existing] = await connection.execute("SELECT user_id FROM users WHERE email = ?", [email.trim().toLowerCase()]);
    if (existing.length) return res.status(409).json({ message: "An account with this email already exists." });

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await connection.execute(
      "INSERT INTO users (full_name, email, password_hash, role, account_status) VALUES (?, ?, ?, ?, 'pending')",
      [full_name.trim(), email.trim().toLowerCase(), passwordHash, role]
    );

    // Student/company profile records require additional mandatory fields in this database.
    // Those profiles can be completed after registration without guessing missing values.
    res.status(201).json({
      message: "Account created. Your account is pending approval.",
      user: { user_id: result.insertId, full_name: full_name.trim(), email: email.trim().toLowerCase(), role, account_status: "pending" }
    });
  } catch (error) {
    next(error);
  } finally {
    connection.release();
  }
});

router.post("/login", async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password are required." });

  try {
    const [rows] = await pool.execute(
      "SELECT user_id, full_name, email, password_hash, role, account_status FROM users WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()]
    );
    if (!rows.length) return res.status(401).json({ message: "Incorrect email or password." });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ message: "Incorrect email or password." });
    if (user.account_status === "rejected") return res.status(403).json({ message: "This account has been rejected. Contact the administrator." });

    const token = jwt.sign(
      { user_id: user.user_id, email: user.email, role: user.role, account_status: user.account_status },
      process.env.JWT_SECRET || "change_this_secret_before_deploying",
      { expiresIn: "1d" }
    );
    res.json({
      message: user.account_status === "pending" ? "Login successful. Your account is awaiting approval." : "Login successful.",
      token,
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        account_status: user.account_status
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
