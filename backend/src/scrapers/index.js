const puppeteer = require("puppeteer");
const { scrapeTrendyol } = require("./trendyol");
const { scrapeMigros } = require("./migros");
const { scrapeA101 } = require("./a101");
const { scrapeSok } = require("./sok");
const { scrapeCarrefour } = require("./carrefour");
const { scrapeHepsiburada } = require("./hepsiburada");

async function scrapeAll(productName) {
  const browser = await puppeteer.launch({ headless: true });
  let results = [];

  try {
    const [trendyol, migros, a101, sok, carrefour, hepsiburada] = await Promise.all([
      scrapeTrendyol(productName, browser),
      scrapeMigros(productName, browser),
      scrapeA101(productName, browser),
      scrapeSok(productName, browser),
      scrapeCarrefour(productName, browser),
      scrapeHepsiburada(productName, browser),
    ]);

    results = [...trendyol, ...migros, ...a101, ...sok, ...carrefour, ...hepsiburada];
  } catch (err) {
    console.error("Scraper error:", err.message);
  } finally {
    await browser.close();
  }

  return results;
}

module.exports = { scrapeAll };
