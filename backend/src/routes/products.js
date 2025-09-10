// backend/src/routes/products.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { createProduct, getProducts , deleteProduct, updateProduct } = require('../controllers/productController');

// create product (auth required)
router.post('/', authMiddleware, createProduct);

// list products for current user
router.get('/', authMiddleware, getProducts);

router.put('/:id', authMiddleware, updateProduct);   // update
router.delete('/:id', authMiddleware, deleteProduct); // delete

module.exports = router;



