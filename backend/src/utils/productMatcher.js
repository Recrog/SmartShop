// Ürün eşleştirme ve gruplama yardımcı fonksiyonları

/**
 * Ürün başlığından marka ve model bilgilerini çıkarır
 */
function extractProductInfo(title) {
  if (!title) return { brand: null, model: null, cleanTitle: title };

  const cleanTitle = title.toLowerCase().trim();
  
  // Yaygın markalar
  const brands = [
    'samsung', 'apple', 'iphone', 'xiaomi', 'huawei', 'oppo', 'vivo', 'realme',
    'nokia', 'lg', 'sony', 'motorola', 'oneplus', 'google', 'pixel',
    'hp', 'dell', 'asus', 'lenovo', 'acer', 'msi', 'macbook',
    'nike', 'adidas', 'puma', 'new balance', 'converse',
    'zara', 'h&m', 'mango', 'koton', 'defacto', 'lcw'
  ];

  let detectedBrand = null;
  for (const brand of brands) {
    if (cleanTitle.includes(brand)) {
      detectedBrand = brand;
      break;
    }
  }

  // Model numaralarını bul (A31, iPhone 13, Galaxy S21 gibi)
  const modelPatterns = [
    /([a-z]+\s*\d+[\w]*)/gi, // iPhone 13, Galaxy S21, A31
    /(\d+[\w]*\s*[a-z]+)/gi, // 13 Pro, 21 Ultra
    /(pro|max|plus|mini|ultra|lite|se)/gi // Pro, Max, Plus gibi
  ];

  let detectedModels = [];
  for (const pattern of modelPatterns) {
    const matches = cleanTitle.match(pattern);
    if (matches) {
      detectedModels = detectedModels.concat(matches);
    }
  }

  // En uzun model ismini seç
  const model = detectedModels.length > 0 
    ? detectedModels.reduce((a, b) => a.length > b.length ? a : b)
    : null;

  return {
    brand: detectedBrand,
    model: model ? model.toLowerCase() : null,
    cleanTitle: cleanTitle
  };
}

/**
 * İki ürünün aynı ürün olup olmadığını kontrol eder
 */
function isSameProduct(product1, product2) {
  const info1 = extractProductInfo(product1.title || product1.name);
  const info2 = extractProductInfo(product2.title || product2.name);

  // Marka eşleşmesi
  if (info1.brand && info2.brand && info1.brand !== info2.brand) {
    return false;
  }

  // Model eşleşmesi
  if (info1.model && info2.model) {
    return info1.model === info2.model;
  }

  // Başlık benzerliği (basit yaklaşım)
  const similarity = calculateSimilarity(info1.cleanTitle, info2.cleanTitle);
  return similarity > 0.7; // %70 benzerlik
}

/**
 * İki string arasındaki benzerliği hesaplar (0-1 arası)
 */
function calculateSimilarity(str1, str2) {
  if (!str1 || !str2) return 0;
  
  const words1 = str1.split(' ').filter(w => w.length > 2);
  const words2 = str2.split(' ').filter(w => w.length > 2);
  
  let commonWords = 0;
  for (const word1 of words1) {
    for (const word2 of words2) {
      if (word1 === word2 || word1.includes(word2) || word2.includes(word1)) {
        commonWords++;
        break;
      }
    }
  }
  
  const totalWords = Math.max(words1.length, words2.length);
  return totalWords > 0 ? commonWords / totalWords : 0;
}

/**
 * Ürünleri gruplar - aynı ürünün farklı mağaza fiyatlarını birleştirir
 */
function groupSimilarProducts(products) {
  if (!Array.isArray(products) || products.length === 0) return [];

  const groups = [];
  
  for (const product of products) {
    let addedToGroup = false;
    
    // Mevcut gruplardan birinde eşleşme var mı?
    for (const group of groups) {
      if (isSameProduct(product, group.products[0])) {
        group.products.push(product);
        
        // En ucuz fiyatı güncelle
        if (product.price < group.cheapestPrice) {
          group.cheapestPrice = product.price;
          group.cheapestStore = product.storeName;
          group.cheapestUrl = product.url;
          group.image = product.image || group.image;
        }
        
        addedToGroup = true;
        break;
      }
    }
    
    // Eşleşme yoksa yeni grup oluştur
    if (!addedToGroup) {
      const productInfo = extractProductInfo(product.title);
      groups.push({
        id: `product_${groups.length}`,
        title: product.title,
        brand: productInfo.brand,
        model: productInfo.model,
        cheapestPrice: product.price,
        cheapestStore: product.storeName,
        cheapestUrl: product.url,
        image: product.image,
        products: [product], // Tüm varyantlar
        storeCount: 1
      });
    }
  }
  
  // Grupları en ucuz fiyata göre sırala
  groups.sort((a, b) => a.cheapestPrice - b.cheapestPrice);
  
  // Store count'ları güncelle
  groups.forEach(group => {
    group.storeCount = group.products.length;
  });
  
  return groups;
}

/**
 * Bir ürün için en iyi fiyatları bulur
 */
function findBestPricesForProduct(productName, allProducts) {
  const targetInfo = extractProductInfo(productName);
  
  const matchingProducts = allProducts.filter(product => 
    isSameProduct({ title: productName }, product)
  );
  
  // Fiyata göre sırala
  matchingProducts.sort((a, b) => (a.price || 0) - (b.price || 0));
  
  return matchingProducts;
}

module.exports = {
  extractProductInfo,
  isSameProduct,
  groupSimilarProducts,
  findBestPricesForProduct,
  calculateSimilarity
};
