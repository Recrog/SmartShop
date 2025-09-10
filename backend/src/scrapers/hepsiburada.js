async function scrapeHepsiburada(productName, browser) {
  const page = await browser.newPage();
  const results = [];

  try {
    const searchUrl = `https://www.hepsiburada.com/ara?q=${encodeURIComponent(productName)}`;
    await page.goto(searchUrl, { waitUntil: "domcontentloaded" });

    const products = await page.$$eval(".productListContent-item", (items) =>
      items.slice(0, 5).map((el) => {
        const title = el.querySelector(".product-title")?.innerText;
        const price = el.querySelector(".price-value")?.innerText
          ?.replace(/[^\d,]/g, "")
          .replace(",", ".");
        const url = el.querySelector("a")?.href;
        const rating = el.querySelector(".rating")?.innerText || null;
        const img = el.querySelector("img")?.src;

        return {
          title,
          price: price ? parseFloat(price) : null,
          rating: rating ? parseFloat(rating) : null,
          imgage:img || null,
          url,
          storeName: "Hepsiburada",
        };
      })
    );

    results.push(...products.filter((p) => p.price));
  } catch (err) {
    console.error("Hepsiburada scraper hata:", err.message);
  } finally {
    await page.close();
  }

  return results;
}

module.exports = { scrapeHepsiburada };
