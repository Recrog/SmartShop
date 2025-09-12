// backend/src/controllers/productController.js
const Product = require('../db/models/product');
const StorePrice = require('../db/models/storePrice');
const { scrapeAll } = require('../scrapers');

async function createProduct(req, res) {
  try {
    console.log("🔍 Debug - createProduct called");
    console.log("🔍 Debug - req.user:", req.user);
    console.log("🔍 Debug - req.body:", req.body);
    
    const userId = req.user.id;
    const { name, defaultPrice, defaultStore, barcode } = req.body;

    if (!name) {
      console.log("❌ Debug - Ürün adı eksik");
      return res.status(400).json({ message: "Ürün adı gerekli" });
    }

    console.log("🔍 Debug - Creating product with:", {
      name,
      defaultPrice: defaultPrice != null ? parseFloat(defaultPrice) : null,
      defaultStore: defaultStore || null,
      barcode: barcode || null,
      UserId: userId
    });

    const product = await Product.create({
      name,
      defaultPrice: defaultPrice != null ? parseFloat(defaultPrice) : null,
      defaultStore: defaultStore || null,
      barcode: barcode || null,
      UserId: userId
    });

    console.log("✅ Debug - Product created:", product);

    // NOT: Arka plan scraper devre dışı - frontend'ten gelen fiyatları kullanıyoruz
    // Bu sayede veri karışması önlenir
    console.log("ℹ️ Background scraper disabled - using frontend prices");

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
      order: [['createdAt', 'DESC']],
      include: [StorePrice],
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
    
    console.log("🗑️ Debug - deleteProduct called for ID:", id, "by user:", userId);
    
    const product = await Product.findByPk(id);

    if (!product) {
      console.log("❌ Debug - Product not found:", id);
      return res.status(404).json({ message: "Ürün bulunamadı" });
    }
    
    if (product.UserId !== userId) {
      console.log("❌ Debug - Unauthorized access. Product owner:", product.UserId, "Request user:", userId);
      return res.status(403).json({ message: "Bu ürünü silme yetkiniz yok" });
    }

    // Önce ilişkili fiyatları sil
    await StorePrice.destroy({
      where: { ProductId: id }
    });
    
    console.log("🗑️ Debug - Associated prices deleted for product:", id);

    // Sonra ürünü sil
    await product.destroy();
    
    console.log("✅ Debug - Product deleted successfully:", id);

    res.json({ 
      message: "Ürün başarıyla silindi",
      deletedProduct: {
        id: product.id,
        name: product.name
      }
    });
  } catch (err) {
    console.error("❌ Debug - Delete product error:", err);
    res.status(500).json({ message: "Ürün silinemedi", error: err.message });
  }
}



module.exports = { createProduct, getProducts, deleteProduct, updateProduct };
