require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const driveRoutes = require("./routes/drives");
const applicationRoutes = require("./routes/applications");
const { pool } = require("./db");

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, message: "Campus Connect API and MySQL are connected." });
  } catch (error) {
    console.error("MySQL connection error:", error);

    res.status(500).json({
        ok: false,
        message: "API is running, but MySQL connection failed.",
        error: error.message
    });
}
});

app.use("/api/auth", authRoutes);
app.use("/api/drives", driveRoutes);
app.use("/api/applications", applicationRoutes);

app.use((req, res) => res.status(404).json({ message: "API route not found." }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "An unexpected server error occurred." });
});

const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, () => console.log(`Campus Connect API running at http://localhost:${PORT}`));
