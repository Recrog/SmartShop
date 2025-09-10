async function scrapeSok(productName, browser) {
  const page = await browser.newPage();
  
  const results = [];

  try {
    const searchUrl = `https://www.sokmarket.com.tr/search?q=${encodeURIComponent(productName)}`;
    await page.goto(searchUrl, { waitUntil: "domcontentloaded" });

    const products = await page.$$eval(".product-item", (items) =>
      items.slice(0, 5).map((el) => {
        const title = el.querySelector(".product-title")?.innerText;
        const price = el.querySelector(".price")?.innerText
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
          storeName: "Şok",
        };
      })
    );

    results.push(...products.filter((p) => p.price));
  } catch (err) {
    console.error("Şok scraper hata:", err.message);
  } finally {
    await page.close();
  }

  return results;
}

module.exports = { scrapeSok };
