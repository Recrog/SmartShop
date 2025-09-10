// backend/src/scrapers/exampleScrapper.js
const puppeteer = require("puppeteer");

// Basit örnek: Trendyol veya Migros ürün araması
async function scrapePrices(productName) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  const results = [];

  try {
    // ÖRNEK: Trendyol
    //Ürün ismini alıyor.
    //Trendyol’da aratıyor, ilk 3 sonucu dönüyor.
    //İleride Migros, A101 vb. eklenebilir.
    const searchUrl = `https://www.trendyol.com/sr?q=${encodeURIComponent(productName)}`;
    await page.goto(searchUrl, { waitUntil: "domcontentloaded" });

    const products = await page.$$eval(".prdct-cntnr-wrppr .p-card-chldrn-cntnr", (items) =>
      items.slice(0, 3).map((el) => {
        const title = el.querySelector(".prdct-desc-cntnr-ttl")?.innerText;
        const price = el.querySelector(".prc-box-sllng")?.innerText.replace(/[^\d,]/g, "").replace(",", ".");
        const url = el.querySelector("a")?.href;
        return { title, price: parseFloat(price), url, storeName: "Trendyol" };
      })
    );

    results.push(...products.filter((p) => p.price));
  } catch (err) {
    console.error("Scraper hata:", err.message);
  } finally {
    await browser.close();
  }

  return results;
}

module.exports = { scrapePrices };
