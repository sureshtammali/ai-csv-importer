const express = require("express");
const multer = require("multer");
const { parseCSV } = require("../utils/csvParser");
const { processBatches } = require("../services/importService");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post("/preview", upload.single("file"), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const records = parseCSV(req.file.buffer);
    if (records.length === 0) return res.status(400).json({ error: "CSV file is empty or has no valid rows" });

    res.json({ records, total: records.length });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/import", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const records = parseCSV(req.file.buffer);
    if (records.length === 0) return res.status(400).json({ error: "CSV file is empty or has no valid rows" });

    const { imported, skipped } = await processBatches(records);

    res.json({
      imported,
      skipped,
      total_imported: imported.length,
      total_skipped: skipped.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
