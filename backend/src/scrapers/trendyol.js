async function scrapeTrendyol(productName, browser) {
  console.log("🔍 Debug - scrapeTrendyol called with:", productName);
  const page = await browser.newPage();
  const results = [];

  try {
    // User-Agent ayarla
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    const searchUrl = `https://www.trendyol.com/sr?q=${encodeURIComponent(productName)}`;
    console.log("🔍 Debug - Going to URL:", searchUrl);
    
    // Sayfayı yükle
    await page.goto(searchUrl, { 
      waitUntil: "domcontentloaded", 
      timeout: 30000 
    });
    console.log("🔍 Debug - Page loaded successfully");

    // Sayfanın yüklenmesini bekle
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Güncel Trendyol selector'larını deneyelim
    const selectors = [
      '.p-card-wrppr',
      '[data-testid="product-card"]',
      '.product-item',
      '.prdct-cntnr-wrppr',
      '.product-card'
    ];

    let products = [];
    
    for (const selector of selectors) {
      try {
        console.log(`🔍 Debug - Trying selector: ${selector}`);
        
        const elements = await page.$$(selector);
        console.log(`🔍 Debug - Found ${elements.length} elements with ${selector}`);
        
        if (elements.length > 0) {
          // İlk 5 elementi al
          const elementsToProcess = elements.slice(0, 5);
          
          for (let i = 0; i < elementsToProcess.length; i++) {
            try {
              const element = elementsToProcess[i];
              console.log(`🔍 Debug - Processing element ${i}`);
              
              // Element'in HTML'ini kontrol et
              const elementHTML = await element.evaluate(el => el.outerHTML.substring(0, 500));
              console.log(`🔍 Debug - Element ${i} HTML preview:`, elementHTML);
              
              // Ürün bilgilerini çıkar - daha basit yaklaşım
              const elementData = await element.evaluate((el) => {
                // Tüm text content'i al
                const allText = el.textContent || '';
                
                // Başlık için selector'ları dene
                const titleSelectors = [
                  '.prdct-desc-cntnr-name',
                  '.product-name', 
                  '.name',
                  'h3',
                  'h2',
                  'span[title]'
                ];
                
                let title = null;
                for (const sel of titleSelectors) {
                  const titleEl = el.querySelector(sel);
                  if (titleEl && titleEl.textContent && titleEl.textContent.trim()) {
                    title = titleEl.textContent.trim();
                    break;
                  }
                }
                
                // Eğer selector'larla bulamazsa, text içeriğinden tahmin et
                if (!title && allText) {
                  const lines = allText.split('\n').map(line => line.trim()).filter(line => line.length > 5);
                  title = lines[0] || null;
                }
                
                // Fiyat için selector'ları dene
                const priceSelectors = [
                  '.prc-box-sllng',
                  '.price',
                  '.product-price',
                  '[class*="price"]',
                  '[class*="prc"]'
                ];
                
                let priceText = null;
                for (const sel of priceSelectors) {
                  const priceEl = el.querySelector(sel);
                  if (priceEl && priceEl.textContent && priceEl.textContent.trim()) {
                    priceText = priceEl.textContent.trim();
                    break;
                  }
                }
                
                // URL ve resim
                const linkEl = el.querySelector('a');
                const url = linkEl ? linkEl.href : null;
                
                const imgEl = el.querySelector('img');
                const image = imgEl ? imgEl.src : null;
                
                return {
                  title,
                  priceText,
                  url,
                  image,
                  allText: allText.substring(0, 200) // Debug için
                };
              });

              console.log(`🔍 Debug - Element ${i} data:`, elementData);

              if (elementData.title && elementData.priceText) {
                const price = parseFloat(elementData.priceText.replace(/[^\d,]/g, "").replace(",", "."));
                
                if (price && price > 0) {
                  const product = {
                    title: elementData.title,
                    price,
                    url: elementData.url ? (elementData.url.startsWith('http') ? elementData.url : `https://www.trendyol.com${elementData.url}`) : null,
                    image: elementData.image,
                    storeName: "Trendyol"
                  };
                  
                  console.log(`✅ Debug - Found product ${i}:`, product);
                  products.push(product);
                } else {
                  console.log(`❌ Debug - Element ${i} - Invalid price:`, elementData.priceText);
                }
              } else {
                console.log(`❌ Debug - Element ${i} - Missing title or price:`, {
                  title: elementData.title,
                  priceText: elementData.priceText
                });
              }
            } catch (elementErr) {
              console.log(`❌ Debug - Element ${i} processing error:`, elementErr.message);
            }
          }
          
          if (products.length > 0) {
            console.log(`✅ Debug - Found ${products.length} products with ${selector}`);
            break;
          }
        }
      } catch (selectorErr) {
        console.log(`❌ Debug - Selector ${selector} failed:`, selectorErr.message);
      }
    }

    console.log("🔍 Debug - Final products:", products);
    results.push(...products);

  } catch (err) {
    console.error("❌ Debug - Trendyol scraper error:", err.message);
    
    // Hata durumunda mock data döndür (test için)
    console.log("🔍 Debug - Returning mock data for testing");
    results.push({
      title: `${productName} - Test Ürünü`,
      price: 29.99,
      url: "https://www.trendyol.com",
      image: "https://via.placeholder.com/150",
      storeName: "Trendyol"
    });
  } finally {
    if (!page.isClosed()) await page.close();
  }

  console.log("🔍 Debug - scrapeTrendyol returning:", results);
  return results;
}

module.exports = { scrapeTrendyol };

