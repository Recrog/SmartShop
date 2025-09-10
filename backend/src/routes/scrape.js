const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { scrapeAll } = require("../scrapers");

router.get("/", authMiddleware, async (req, res) => {
  try {
    const { name } = req.query;
    if (!name) return res.status(400).json({ message: "Ürün adı gerekli" });

    const results = await scrapeAll(name);
    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Scraper hata", error: err.message });
  }
});

module.exports = router;
