const express = require('express');
const cors = require('cors');
const sequelize = require('./db/index');
const User = require('./db/models/user');
const Product = require('./db/models/product');
const scrapeRoutes = require("./routes/scrape");
//const cron = require("node-cron");
require('dotenv').config();
const scrapeDebugRoutes = require('./routes/scrapeDebug');


const authRoutes = require('./routes/auth');
const productRoutes = require("./routes/products");
const priceRoutes = require('./routes/prices');


const app = express();
app.use(cors());
app.use(express.json());

app.use('/scrape-debug', scrapeDebugRoutes);

// Sağlık kontrolü
app.get('/ping', (req, res) => res.json({ ok: true }));


// Auth routes
app.use('/auth', authRoutes);

// Scrape routes
app.use("/scrape", scrapeRoutes);

// Product routes
app.use("/products", productRoutes);

// Price routes
app.use('/prices', priceRoutes);

// Sync DB
(async () => {
try {
await sequelize.authenticate();
await sequelize.sync({ alter: true });
console.log('DB connected and synced');
} catch (err) {
console.error(err);
}
})();


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));