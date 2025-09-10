// backend/src/db/models/product.js
const { DataTypes } = require('sequelize');
const sequelize = require('../index');
const User = require('./user');

const Product = sequelize.define('Product', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  // Kullanıcının elle ekleyebileceği/varsayılan fiyat (isteğe bağlı)
  defaultPrice: { type: DataTypes.FLOAT, allowNull: true },
  // Bu default fiyatın hangi mağazaya ait olduğunu saklayabiliriz (isteğe bağlı)
  defaultStore: { type: DataTypes.STRING, allowNull: true },
  // Barkod/ürün kodu (isteğe bağlı)
  barcode: { type: DataTypes.STRING, allowNull: true }
});

// ilişki: her ürün bir kullanıcıya ait
Product.belongsTo(User);
User.hasMany(Product);

module.exports = Product;

