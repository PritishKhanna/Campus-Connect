const router = require("express").Router();
const { pool } = require("../db");

router.get("/", async (req, res, next) => {
  try {
    const { search = "", type = "" } = req.query;
    let sql = `
      SELECT d.drive_id, d.title, d.description, d.opportunity_type, d.location,
             d.work_mode, d.stipend_or_salary, d.application_deadline, d.drive_start_date,
             d.external_link, d.drive_status, c.company_name, c.industry,
             cat.category_name
      FROM placement_drives d
      JOIN companies c ON c.company_id = d.company_id
      JOIN categories cat ON cat.category_id = d.category_id
      WHERE d.drive_status = 'Open'
    `;
    const params = [];
    if (type) {
      sql += " AND d.opportunity_type = ?";
      params.push(type);
    }
    if (search) {
      sql += " AND (d.title LIKE ? OR d.description LIKE ? OR c.company_name LIKE ? OR d.location LIKE ?)";
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }
    sql += " ORDER BY d.created_at DESC";
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT d.*, c.company_name, c.industry, cat.category_name
       FROM placement_drives d
       JOIN companies c ON c.company_id = d.company_id
       JOIN categories cat ON cat.category_id = d.category_id
       WHERE d.drive_id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: "Opportunity not found." });
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
