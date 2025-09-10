async function scrapeA101(productName, browser) {
  const page = await browser.newPage();
  const results = [];

  try {
    const searchUrl = `https://www.a101.com.tr/list/?search_text=${encodeURIComponent(productName)}`;
    await page.goto(searchUrl, { waitUntil: "domcontentloaded" });

    const products = await page.$$eval(".product-card", (items) =>
      items.slice(0, 5).map((el) => {
        const title = el.querySelector(".name")?.innerText;
        const price = el.querySelector(".current")?.innerText
          ?.replace(/[^\d,]/g, "")
          .replace(",", ".");
        const url = el.querySelector("a")?.href;
        const rating = el.querySelector(".rating")?.innerText || null;
        const img = el.querySelector("img")?.src;

        return {
          title,
          price: price ? parseFloat(price) : null,
          rating: rating ? parseFloat(rating) : null,
          image : img || null,
          url,
          storeName: "A101",
        };
      })
    );

    results.push(...products.filter((p) => p.price));
  } catch (err) {
    console.error("A101 scraper hata:", err.message);
  } finally {
    await page.close();
  }

  return results;
}

module.exports = { scrapeA101 };
