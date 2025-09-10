async function scrapeTrendyol(productName, browser) {
  const page = await browser.newPage();
  const results = [];

  try {
    const searchUrl = `https://www.trendyol.com/sr?q=${encodeURIComponent(productName)}`;
    await page.goto(searchUrl, { waitUntil: "domcontentloaded" });

    const products = await page.$$eval(".prdct-cntnr-wrppr .p-card-chldrn-cntnr", (items) =>
      items.slice(0, 5).map((el) => {
        const title = el.querySelector(".prdct-desc-cntnr-ttl")?.innerText;
        const price = el.querySelector(".prc-box-sllng")?.innerText
          ?.replace(/[^\d,]/g, "")
          .replace(",", ".");
        const url = el.querySelector("a")?.href;
        const rating = el.querySelector(".ratings .rating-score")?.innerText || null;
        const img = el.querySelector("img")?.src;

        return {
          title,
          price: price ? parseFloat(price) : null,
          rating: rating ? parseFloat(rating) : null,
          url,
          image: img || null,
          storeName: "Trendyol",
        };
      })
    );

    results.push(...products.filter((p) => p.price));
  } catch (err) {
    console.error("Trendyol scraper hata:", err.message);
  } finally {
    await page.close();
  }

  return results;
}

module.exports = { scrapeTrendyol };
