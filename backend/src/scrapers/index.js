const puppeteer = require("puppeteer");
const { scrapeTrendyol } = require("./trendyol");
//const { scrapeMigros } = require("./migros");
//const { scrapeA101 } = require("./a101");
//const { scrapeSok } = require("./sok");
//const { scrapeCarrefour } = require("./carrefour");
//const { scrapeHepsiburada } = require("./hepsiburada");

async function scrapeAll(productName) {
  console.log("🔍 Debug - scrapeAll called with:", productName);
  const browser = await puppeteer.launch({ 
    headless: true,
    args: [
      "--no-sandbox", 
      "--disable-setuid-sandbox",
      "--disable-web-security",
      "--disable-features=VizDisplayCompositor",
      "--disable-dev-shm-usage",
      "--no-first-run",
      "--disable-default-apps"
    ],
    defaultViewport: { width: 1200, height: 900 },
    ignoreDefaultArgs: ['--disable-extensions']
  });
  let results = [];

  try {
    console.log("🔍 Debug - Browser launched, starting scrapers");
    
    // Birisi fail olursa hepsi fail olur diye düşünüyordum ama öyle değilmiş.
    // Hepsi kendi içinde try-catch yapıyor.
    // Yani bir site down olsa bile diğerleri çalışmaya devam ediyor.
    // Bu yüzden hepsini Promise.all ile paralel çalıştırmak mantıklı.
    // Ancak burada da her bir scraper'ın kendi içinde hata yönetimi yapması önemli.
    // İçinde trendyol, migros, altında diğerleri
    const [trendyol] = await Promise.all([
      scrapeTrendyol(productName, browser),
      
    ]);

    console.log("🔍 Debug - Trendyol results:", trendyol);
    results = [...trendyol];
    console.log("🔍 Debug - Final results:", results);
  } catch (err) {
    console.error("❌ Debug - Scraper error:", err.message);
  } finally {
    await browser.close();
    console.log("🔍 Debug - Browser closed");
  }

  return results;
}

module.exports = { scrapeAll };
