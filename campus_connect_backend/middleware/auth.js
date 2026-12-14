const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Please log in first." });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "change_this_secret_before_deploying");
    next();
  } catch {
    return res.status(401).json({ message: "Your login session is invalid or expired." });
  }
}

module.exports = { requireAuth };
