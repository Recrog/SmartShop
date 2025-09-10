1.si Backend,Frontend Kurmak --->Database i initialize et(postgreSQL vb ise)
2.si Dependiesleri kurmak, 
3.sü Olacak bağlantıları planlamak, sayfaları kurup (mesela login) ENDPOINT bir bağlantı noktası vermesi
mesela  try{ get fetch post } diyip  tanımlanıp bir endpoint oluşturmak /auth/register budur, 
Örnek : 
// POST /auth/login - Kullanıcı girişi ve JWT üretimi (BU EXPRES.JS farklı versyion altında)
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Giriş doğrulama
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Kullanıcıyı bul
    const user = users.find(user => user.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Şifre kontrolü
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // JWT üretimi
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });

    // Başarılı yanıt
    res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});
(ÖRNEK TSX de)
// Sunucuyu başlat
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

 try {
      const res = await fetch("http://localhost:5000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token); // 🔑 token kaydı
        setMessage("✅ Giriş başarılı!");
      } else {
        setMessage(data.message || "❌ Giriş başarısız.");
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Sunucuya bağlanılamadı.");
    }
  

AÇIKLAMA:
Mesela bir product sayfası yapıcaz, productu tanımlıyoruz(Kendisini intialize etme), product route u tanımlıyoruz(Buraya gidicek vb) ve server.js de onu ekliyoruz yolunu.

1.si   
const { DataTypes } = require("sequelize");
const sequelize = require("../index");
const User = require("./user");

const Product = sequelize.define("Product", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.FLOAT, allowNull: false },
});

// ilişki: her ürün bir kullanıcıya ait
Product.belongsTo(User);
User.hasMany(Product);

module.exports = Product;


2.si   
const express = require("express");
const jwt = require("jsonwebtoken");
const Product = require("../db/models/product");
const User = require("../db/models/user");

const router = express.Router();

// middleware: JWT doğrulama
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ message: "Token gerekli" });

  const token = authHeader.split(" ")[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Geçersiz token" });
    req.user = user;
    next();
  });
}

// ürün ekle
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, price } = req.body;
    const product = await Product.create({
      name,
      price,
      UserId: req.user.id,
    });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Ürün eklenemedi", error: err.message });
  }
});

// ürünleri listele
router.get("/", authMiddleware, async (req, res) => {
  try {
    const products = await Product.findAll({
      where: { UserId: req.user.id },
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Ürünler getirilemedi", error: err.message });
  }
});

module.exports = router;

3.sü 
// Product routes  server.js(Backendinkini yapıyoruz mesela)
app.use("/products", productRoutes);


4.sü Frontendini tasarla 
import React, { useEffect, useState } from "react";

function Products() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  const token = localStorage.getItem("token");

  // ürünleri çek
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:5000/products", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setProducts(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProducts();
  }, [token]);

  // ürün ekle
  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, price }),
      });
      const data = await res.json();
      if (res.ok) {
        setProducts([...products, data]);
        setName("");
        setPrice("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Ürünlerim</h1>

      <form onSubmit={handleAdd} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Ürün adı"
          className="border p-2 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Fiyat"
          className="border p-2 rounded"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
        <button type="submit" className="bg-blue-600 text-white px-4 rounded">
          Ekle
        </button>
      </form>

      <ul className="space-y-2">
        {products.map((p) => (
          <li key={p.id} className="border p-2 rounded">
            {p.name} — {p.price} ₺
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Products;

5.si Router a ekle  (src/App.jsx)
import Products from "./pages/Products";

<Routes>
  <Route path="/register" element={<Register />} />
  <Route path="/login" element={<Login />} />
  <Route path="/products" element={<Products />} />
</Routes>



