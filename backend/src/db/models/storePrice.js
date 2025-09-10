// backend/src/db/models/storePrice.js
const { DataTypes } = require('sequelize');
const sequelize = require('../index');
const Product = require('./product');

const StorePrice = sequelize.define('StorePrice', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  storeName: { type: DataTypes.STRING, allowNull: false }, // Migros, A101, vs.
  url: { type: DataTypes.STRING, allowNull: true },
  price: { type: DataTypes.FLOAT, allowNull: false },
  image: { type: DataTypes.STRING, allowNull: true },   // 🔥 görsel URL
  checkedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  rating: { type: DataTypes.FLOAT, allowNull: true }
});

// ilişki (her fiyat bir ürüne ait)
StorePrice.belongsTo(Product);
Product.hasMany(StorePrice, { onDelete: 'CASCADE' });

module.exports = StorePrice;
