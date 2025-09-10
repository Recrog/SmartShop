// frontend/src/pages/Products.jsx
import React, { useEffect, useState } from "react";

function Products() {
  const [products, setProducts] = useState([]);
  const [prices, setPrices] = useState([]); // ayrı /prices endpointinden geliyor
  const [loading, setLoading] = useState(true);

  // product ekleme formu state'leri
  const [newName, setNewName] = useState("");
  const [newDefaultPrice, setNewDefaultPrice] = useState("");
  const [newDefaultStore, setNewDefaultStore] = useState("");

  // fiyat ekleme state'leri
  const [selectedProductId, setSelectedProductId] = useState("");
  const [storeName, setStoreName] = useState("");
  const [storeUrl, setStoreUrl] = useState("");
  const [storePrice, setStorePrice] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [resP, resPrices] = await Promise.all([
          fetch("http://localhost:5000/products", { headers: { Authorization: `Bearer ${token}` } }),
          fetch("http://localhost:5000/prices", { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        const productsData = await resP.json();
        const pricesData = await resPrices.json();
        setProducts(productsData);
        setPrices(pricesData);
      } catch (err) {
        console.error("Hata:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  // ürün ekleme
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newName) return alert("Ürün adı gerekli.");

    try {
      const res = await fetch("http://localhost:5000/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newName,
          defaultPrice: newDefaultPrice !== "" ? parseFloat(newDefaultPrice) : null,
          defaultStore: newDefaultStore || null,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setProducts(prev => [data, ...prev]);
        setNewName("");
        setNewDefaultPrice("");
        setNewDefaultStore("");
      } else {
        alert(data.message || "Ürün eklenemedi.");
      }
    } catch (err) {
      console.error(err);
      alert("Sunucu hatası.");
    }
  };

  // fiyat ekleme (mevcut)
  const handleAddPrice = async (e) => {
    e.preventDefault();
    if (!selectedProductId || !storeName || !storePrice) return alert("Tüm alanları doldurun.");

    try {
      const res = await fetch("http://localhost:5000/prices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: selectedProductId,
          storeName,
          url: storeUrl,
          price: parseFloat(storePrice),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        // fiyat eklendi -> fiyat listesini tekrar çek
        const resPrices = await fetch("http://localhost:5000/prices", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const pricesData = await resPrices.json();
        setPrices(pricesData);

        setStoreName("");
        setStoreUrl("");
        setStorePrice("");
      } else {
        alert(data.message || "Fiyat eklenemedi");
      }
    } catch (err) {
      console.error(err);
      alert("Sunucu hatası");
    }
  };

  // her ürün için en ucuz fiyat (önce storePrices, yoksa product.defaultPrice)
  const cheapestByProduct = (product) => {
    const pfs = prices.filter(p => p.product && Number(p.product.id) === Number(product.id));
    if (pfs.length > 0) {
      // en düşük fiyat object'ini döndür (fiyat kaynağı: mağaza)
      const min = pfs.reduce((a, b) => (Number(a.price) < Number(b.price) ? a : b));
      return { price: Number(min.price), storeName: min.storeName, url: min.url, source: "store" };
    }
    // storePrices yoksa defaultPrice'a bak
    if (product.defaultPrice != null) {
      return { price: Number(product.defaultPrice), storeName: product.defaultStore || "Varsayılan", url: null, source: "default" };
    }
    return null;
  };

  // sepetin en ucuz toplamı (her ürün için en ucuzu seç)
  const totalCheapest = () => {
    if (!products.length) return 0;
    let total = 0;
    for (const p of products) {
      const cheapest = cheapestByProduct(p);
      if (!cheapest) return null; // eksik fiyat
      total += cheapest.price;
    }
    return total;
  };

  if (loading) return <p className="p-6">Yükleniyor...</p>;

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Ürünlerim & Fiyatlar</h1>

      {/* Sepet özeti */}
      <div className="mb-6">
        <h2 className="font-semibold mb-2">Sepetin En Ucuz Toplamı</h2>
        {products.length === 0 ? (
          <p>Henüz ürün yok.</p>
        ) : (
          <>
            {totalCheapest() == null ? (
              <p>Her ürün için fiyat eklenmemiş. (Eksik fiyatlar için fiyat girin veya ürünlere default fiyat ekleyin)</p>
            ) : (
              <p className="text-lg font-bold">{totalCheapest().toFixed(2)} ₺ — (en ucuz kombinasyon)</p>
            )}
          </>
        )}
      </div>

      {/* Ürün ekleme formu */}
      <div className="mb-6 border p-4 rounded">
        <h2 className="font-semibold mb-2">Yeni Ürün Ekle</h2>
        <form onSubmit={handleAddProduct} className="flex flex-col gap-2">
          <input value={newName} onChange={(e)=>setNewName(e.target.value)} className="border p-2 rounded" placeholder="Ürün adı" required />
          <input value={newDefaultPrice} onChange={(e)=>setNewDefaultPrice(e.target.value)} type="number" step="0.01" className="border p-2 rounded" placeholder="Varsayılan fiyat (isteğe bağlı)" />
          <input value={newDefaultStore} onChange={(e)=>setNewDefaultStore(e.target.value)} className="border p-2 rounded" placeholder="Varsayılan mağaza (isteğe bağlı)" />
          <button className="bg-blue-600 text-white py-2 rounded">Ürünü Ekle</button>
        </form>
      </div>

      {/* Ürün kartları */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {products.map((p) => {
          const cheapest = cheapestByProduct(p);
          return (
            <div key={p.id} className="border p-4 rounded">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="text-sm text-gray-600">ID: {p.id}</p>
                  {p.barcode && <p className="text-xs text-gray-500">Barkod: {p.barcode}</p>}
                </div>
                <div>
                  {cheapest ? (
                    <div className="text-right">
                      <div className="text-sm">En ucuz: {cheapest.storeName}</div>
                      <div className="font-bold">{Number(cheapest.price).toFixed(2)} ₺</div>
                      {cheapest.source === "default" && <div className="text-xs text-gray-500">(varsayılan fiyat)</div>}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">Fiyat yok</div>
                  )}
                </div>
              </div>

              <details className="mt-3">
                <summary className="text-sm cursor-pointer">Tüm fiyatlar / geçmiş</summary>
                <ul className="mt-2 space-y-2">
                  {prices.filter(pp => pp.product && Number(pp.product.id) === Number(p.id)).map(pp => (
                    <li key={pp.id} className="text-sm">
                      <strong>{pp.storeName}</strong>: {Number(pp.price).toFixed(2)} ₺
                      {pp.url ? <a className="ml-2 text-blue-600 underline" href={pp.url} target="_blank" rel="noreferrer">link</a> : null}
                      <div className="text-xs text-gray-500">güncellendi: {new Date(pp.checkedAt).toLocaleString()}</div>
                    </li>
                  ))}
                  {prices.filter(pp => pp.product && Number(pp.product.id) === Number(p.id)).length === 0 && (
                    <li className="text-sm text-gray-500">Bu ürüne ait fiyat yok.</li>
                  )}
                </ul>
              </details>
            </div>
          );
        })}
      </div>

      {/* Fiyat ekleme formu */}
      <div className="mb-8 border p-4 rounded">
        <h2 className="font-semibold mb-2">Bir ürüne fiyat ekle</h2>
        <form onSubmit={handleAddPrice} className="flex flex-col gap-2">
          <select value={selectedProductId} onChange={(e)=>setSelectedProductId(e.target.value)} className="border p-2 rounded" required>
            <option value="">Ürün seç</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input value={storeName} onChange={e => setStoreName(e.target.value)} placeholder="Market / Mağaza (örn. Migros)" className="border p-2 rounded" required />
          <input value={storeUrl} onChange={e => setStoreUrl(e.target.value)} placeholder="Ürün sayfası (isteğe bağlı)" className="border p-2 rounded" />
          <input value={storePrice} onChange={e => setStorePrice(e.target.value)} type="number" step="0.01" placeholder="Fiyat" className="border p-2 rounded" required />
          <button className="bg-blue-600 text-white py-2 rounded">Fiyatı Ekle</button>
        </form>
      </div>
    </div>
  );
}

export default Products;

