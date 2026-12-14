const router = require("express").Router();
const { pool } = require("../db");
const { requireAuth } = require("../middleware/auth");

router.post("/", requireAuth, async (req, res, next) => {
  const { drive_id, resume_id = null, cover_letter = null } = req.body;
  if (!drive_id) return res.status(400).json({ message: "drive_id is required." });
  if (req.user.role !== "student") return res.status(403).json({ message: "Only student accounts can apply." });

  try {
    const [students] = await pool.execute("SELECT student_id FROM students WHERE user_id = ?", [req.user.user_id]);
    if (!students.length) {
      return res.status(400).json({
        message: "Your student profile is not complete yet. A student profile with roll number, branch and graduation year is required before applying."
      });
    }
    const studentId = students[0].student_id;
    const [drives] = await pool.execute("SELECT drive_id FROM placement_drives WHERE drive_id = ? AND drive_status = 'Open'", [drive_id]);
    if (!drives.length) return res.status(404).json({ message: "This opportunity is not currently open." });

    const [result] = await pool.execute(
      `INSERT INTO applications (student_id, drive_id, resume_id, application_status, cover_letter)
       VALUES (?, ?, ?, 'Submitted', ?)`,
      [studentId, drive_id, resume_id, cover_letter]
    );
    res.status(201).json({ message: "Application submitted successfully.", application_id: result.insertId });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "You have already applied for this opportunity." });
    next(error);
  }
});

router.get("/mine", requireAuth, async (req, res, next) => {
  if (req.user.role !== "student") return res.status(403).json({ message: "Only student accounts can view student applications." });
  try {
    const [rows] = await pool.execute(
      `SELECT a.application_id, a.application_date, a.application_status, a.cover_letter,
              d.drive_id, d.title, d.opportunity_type, c.company_name
       FROM applications a
       JOIN students s ON s.student_id = a.student_id
       JOIN placement_drives d ON d.drive_id = a.drive_id
       JOIN companies c ON c.company_id = d.company_id
       WHERE s.user_id = ?
       ORDER BY a.application_date DESC`,
      [req.user.user_id]
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
