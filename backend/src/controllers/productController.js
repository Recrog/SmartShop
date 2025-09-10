// backend/src/controllers/productController.js
const Product = require('../db/models/product');
const StorePrice = require('../db/models/storePrice');
const { scrapeAll } = require('../scrapers');

async function createProduct(req, res) {
  try {
    const userId = req.user.id;
    const { name, defaultPrice, defaultStore, barcode } = req.body;

    if (!name) return res.status(400).json({ message: "Ürün adı gerekli" });

    const product = await Product.create({
      name,
      defaultPrice: defaultPrice != null ? parseFloat(defaultPrice) : null,
      defaultStore: defaultStore || null,
      barcode: barcode || null,
      UserId: userId
    });

    // 🔥 Scraper entegrasyonu (arka planda çalışır)
    scrapeAll(name).then(async (prices) => {
      for (const p of prices) {
        await StorePrice.create({
          ProductId: product.id,
          storeName: p.storeName,
          url: p.url,
          price: p.price,
          // görsel varsa kaydet
          image: p.image || null,
          rating: p.rating || null
        });
      }
      console.log(`Scraper ${name} için ${prices.length} fiyat ekledi`);
    });

    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Ürün oluşturulamadı", error: err.message });
  }
}

async function getProducts(req, res) {
  try {
    const userId = req.user.id;
    const products = await Product.findAll({
      where: { UserId: userId },
      order: [['createdAt', 'DESC']]
    });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Ürünler getirilemedi", error: err.message });
  }
}

async function updateProduct(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) return res.status(404).json({ message: "Ürün bulunamadı" });
    if (product.UserId !== userId) return res.status(403).json({ message: "Yetkisiz" });

    const { name, defaultPrice, defaultStore, barcode } = req.body;
    await product.update({
      name: name || product.name,
      defaultPrice: defaultPrice ?? product.defaultPrice,
      defaultStore: defaultStore ?? product.defaultStore,
      barcode: barcode ?? product.barcode
    });

    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Ürün güncellenemedi", error: err.message });
  }
}

async function deleteProduct(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) return res.status(404).json({ message: "Ürün bulunamadı" });
    if (product.UserId !== userId) return res.status(403).json({ message: "Yetkisiz" });

    await product.destroy();
    res.json({ message: "Ürün silindi" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Ürün silinemedi", error: err.message });
  }
}


module.exports = { createProduct, getProducts, deleteProduct, updateProduct };
