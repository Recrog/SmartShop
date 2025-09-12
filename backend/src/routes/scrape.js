const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { scrapeAll } = require("../scrapers");
const { groupSimilarProducts } = require("../utils/productMatcher");

router.get("/", authMiddleware, async (req, res) => {
  try {
    const { name } = req.query;
    console.log("🔍 Debug - Scraper endpoint called with name:", name);
    
    if (!name) {
      console.log("❌ Debug - No product name provided");
      return res.status(400).json({ message: "Ürün adı gerekli" });
    }

    console.log("🔍 Debug - Starting scrapeAll for:", name);
    const rawResults = await scrapeAll(name);
    console.log("🔍 Debug - Raw scraper results:", rawResults);
    console.log("🔍 Debug - Raw results length:", rawResults.length);
    
    // Ürünleri grupla - aynı ürünün farklı mağaza fiyatlarını birleştir
    const groupedResults = groupSimilarProducts(rawResults);
    console.log("🔍 Debug - Grouped results:", groupedResults);
    console.log("🔍 Debug - Grouped results length:", groupedResults.length);
    
    res.json(groupedResults);
  } catch (err) {
    console.error("❌ Debug - Scraper error:", err);
    res.status(500).json({ message: "Scraper hata", error: err.message });
  }
});

module.exports = router;
