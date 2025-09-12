// backend/src/routes/scrapeDebug.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const puppeteer = require("puppeteer");

router.get("/", authMiddleware, async (req, res) => {
  const { name, site = "trendyol", waitForSelector, headless = "true", timeout = 30000 } = req.query;
  if (!name) return res.status(400).json({ message: "name query param gerekli (ör: ?name=siyah%20bardak)" });

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: headless === "true", // debug için headless=false kullanabilirsin
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
      defaultViewport: { width: 1200, height: 900 },
    });

    const page = await browser.newPage();
    // daha gerçekçi user-agent, bazı siteler botu engelleyebilir
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    // site bazlı URL oluştur (şimdilik trendyol destekli; istersen burada diğerleri de tanımla)
    let url;
    if (site === "trendyol") {
      url = `https://www.trendyol.com/sr?q=${encodeURIComponent(name)}`;
    } else {
      // diğer siteler için ekleyebilirsin
      return res.status(400).json({ message: "site param unknown. şimdilik only 'trendyol' destekleniyor" });
    }

    await page.goto(url, { waitUntil: "networkidle2", timeout: Number(timeout) });

    // opsiyonel: belirli bir selector bekle (önemli: ürün liste selector'ı)
    if (waitForSelector) {
      try {
        await page.waitForSelector(waitForSelector, { timeout: 8000 });
      } catch (e) {
        // bekleme başarısızsa devam edeceğiz ama bunu response'ta belirteceğiz
      }
    }

    // sayfanın o anki render edilmiş HTML'i
    const html = await page.content();

    // ekran görüntüsü (base64)
    const screenshotBuffer = await page.screenshot({ fullPage: true });
    const screenshot = screenshotBuffer.toString("base64");

    // ayrıca page'de belirli selector'lar üzerinden JSON döndürmek istersen:
    // örn: ürün kartlarının outerHTML'lerini almak
    let items = [];
    try {
      items = await page.$$eval(".prdct-cntnr-wrppr .p-card-wrppr", (nodes) =>
        nodes.slice(0, 10).map((n) => n.outerHTML)
      );
    } catch (e) {
      items = [];
    }

    await page.close();
    await browser.close();

    return res.json({
      ok: true,
      url,
      meta: {
        site,
        waitedFor: !!waitForSelector,
      },
      itemsCount: items.length,
      itemsSample: items.slice(0, 5), // küçük örnek
      html, // tam render edilmiş HTML
      screenshot, // base64 png — Postman veya data URL ile görebilirsin
    });
  } catch (err) {
    console.error("scrape-debug error:", err);
    try { if (browser && !browser.isConnected()) await browser.close(); } catch(_) {}
    return res.status(500).json({ ok: false, message: "scrape-debug hata", error: String(err) });
  }
});

module.exports = router;
