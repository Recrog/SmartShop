// backend/src/controllers/priceController.js
const StorePrice = require('../db/models/storePrice');
const Product = require('../db/models/product');

async function addPrice(req, res) {
  try {
    const userId = req.user.id;
    const { productId, storeName, url, price } = req.body;
    if (!productId || !storeName || price == null) {
      return res.status(400).json({ message: 'productId, storeName ve price gerekli' });
    }

    // ürünü kontrol et (ürün gerçekten kullanıcıya ait mi)
    const product = await Product.findByPk(productId);
    if (!product) return res.status(404).json({ message: 'Ürün bulunamadı' });
    if (product.UserId !== userId) return res.status(403).json({ message: 'Yetkisiz' });

    const sp = await StorePrice.create({
      ProductId: productId,
      storeName,
      url,
      price,
    });

    res.json(sp);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Fiyat eklenemedi', error: err.message });
  }
}

async function getPrices(req, res) {
  try {
    const userId = req.user.id;
    const { productId } = req.query;

    // Eğer productId verildiyse, o ürüne ait fiyatları döner (ve kullanıcıya ait olmalı)
    if (productId) {
      const product = await Product.findByPk(productId);
      if (!product) return res.status(404).json({ message: 'Ürün bulunamadı' });
      if (product.UserId !== userId) return res.status(403).json({ message: 'Yetkisiz' });

      const prices = await StorePrice.findAll({ where: { ProductId: productId }, order: [['price','ASC']] });
      return res.json(prices);
    }

    // productId yoksa: kullanıcının tüm ürünlerine ait fiyatları döndür (product bilgisiyle)
    const pricesAll = await StorePrice.findAll({
      include: [{
        model: Product,
        where: { UserId: userId },
        attributes: ['id', 'name']
      }],
      order: [['price','ASC']]
    });

    // normalize: her price içinde product bilgisi gelsin
    const normalized = pricesAll.map(p => ({
      id: p.id,
      storeName: p.storeName,
      url: p.url,
      price: p.price,
      checkedAt: p.checkedAt,
      product: p.Product ? { id: p.Product.id, name: p.Product.name } : null
    }));

    res.json(normalized);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Fiyatlar getirilemedi', error: err.message });
  }
}
async function updatePrice(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { storeName, url, price } = req.body;

    const priceRow = await StorePrice.findByPk(id, { include: Product });
    if (!priceRow) return res.status(404).json({ message: "Fiyat bulunamadı" });
    if (priceRow.Product.UserId !== userId) return res.status(403).json({ message: "Yetkisiz" });

    await priceRow.update({
      storeName: storeName ?? priceRow.storeName,
      url: url ?? priceRow.url,
      price: price ?? priceRow.price,
    });

    res.json(priceRow);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Fiyat güncellenemedi", error: err.message });
  }
}

async function deletePrice(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const priceRow = await StorePrice.findByPk(id, { include: Product });
    if (!priceRow) return res.status(404).json({ message: "Fiyat bulunamadı" });
    if (priceRow.Product.UserId !== userId) return res.status(403).json({ message: "Yetkisiz" });

    await priceRow.destroy();
    res.json({ message: "Fiyat silindi" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Fiyat silinemedi", error: err.message });
  }
}

module.exports = { addPrice, getPrices, updatePrice, deletePrice };
