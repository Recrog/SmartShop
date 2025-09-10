async function scrapeMigros(productName, browser) {
  const page = await browser.newPage();
 
  const results = [];

  try {
    const searchUrl = `https://www.migros.com.tr/arama?q=${encodeURIComponent(productName)}`;
    await page.goto(searchUrl, { waitUntil: "domcontentloaded" });

    const products = await page.$$eval(".product-card", (items) =>
      items.slice(0, 5).map((el) => {
        const title = el.querySelector(".title")?.innerText;
        const price = el.querySelector(".amount")?.innerText
          ?.replace(/[^\d,]/g, "")
          .replace(",", ".");
        const url = el.querySelector("a")?.href;
        const rating = el.querySelector(".rating")?.innerText || null;
        const img = el.querySelector("img")?.src;

        return {
          title,
          price: price ? parseFloat(price) : null,
          rating: rating ? parseFloat(rating) : null,
          url,
          image: img || null,
          storeName: "Migros",
        };
      })
    );

    results.push(...products.filter((p) => p.price));
  } catch (err) {
    console.error("Migros scraper hata:", err.message);
  } finally {
    await page.close();
  }

  return results;
}

module.exports = { scrapeMigros };
