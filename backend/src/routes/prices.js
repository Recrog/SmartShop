const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { addPrice, getPrices, updatePrice, deletePrice } = require('../controllers/priceController');

router.post('/', authMiddleware, addPrice);
router.get('/', authMiddleware, getPrices);
router.put('/:id', authMiddleware, updatePrice);   // 🔥 fiyat güncelleme
router.delete('/:id', authMiddleware, deletePrice); // 🔥 fiyat silme

module.exports = router;

