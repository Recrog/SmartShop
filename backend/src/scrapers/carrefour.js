async function scrapeCarrefour(productName, browser) {
  const page = await browser.newPage();
  const results = [];

  try {
    const searchUrl = `https://www.carrefoursa.com/arama?q=${encodeURIComponent(productName)}`;
    await page.goto(searchUrl, { waitUntil: "domcontentloaded" });

    const products = await page.$$eval(".product-card", (items) =>
      items.slice(0, 5).map((el) => {
        const title = el.querySelector(".product-name")?.innerText;
        const price = el.querySelector(".product-price")?.innerText
          ?.replace(/[^\d,]/g, "")
          .replace(",", ".");
        const url = el.querySelector("a")?.href;
        const rating = el.querySelector(".rating")?.innerText || null;
        const img = el.querySelector("img")?.src;

        return {
          title,
          price: price ? parseFloat(price) : null,
          rating: rating ? parseFloat(rating) : null,
          image: img || null,
          url,
          storeName: "CarrefourSA",
        };
      })
    );

    results.push(...products.filter((p) => p.price));
  } catch (err) {
    console.error("Carrefour scraper hata:", err.message);
  } finally {
    await page.close();
  }

  return results;
}

module.exports = { scrapeCarrefour };
