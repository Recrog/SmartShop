// frontend/src/pages/Products.jsx
import React, { useEffect, useState } from "react";
import ScraperCard from "../components/ScraperCard";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // product ekleme formu state'leri
  const [newName, setNewName] = useState("");
  const [newDefaultPrice, setNewDefaultPrice] = useState("");
  const [newDefaultStore, setNewDefaultStore] = useState("");

  // fiyat ekleme formu state'leri
  const [selectedProductId, setSelectedProductId] = useState("");
  const [storeName, setStoreName] = useState("");
  const [storeUrl, setStoreUrl] = useState("");
  const [storePrice, setStorePrice] = useState("");

  // silme işlemi için state
  const [deletingProductId, setDeletingProductId] = useState(null);

  // Scrape sonucu gelen ürünler
  const [scraped, setScraped] = useState([]);

  const token = localStorage.getItem("token");

  // 🔹 Scraper çağrısı
  const handleScrape = async () => {
    if (!newName) {
      alert("Ürün adı gerekli!");
      return;
    }
    
    console.log("🔍 Frontend Debug - Starting scrape for:", newName);
    console.log("🔍 Frontend Debug - Token:", token ? "Token exists" : "No token");
    
    try {
      const url = `http://localhost:5000/scrape?name=${encodeURIComponent(newName)}`;
      console.log("🔍 Frontend Debug - Request URL:", url);
      
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      console.log("🔍 Frontend Debug - Response status:", res.status);
      console.log("🔍 Frontend Debug - Response ok:", res.ok);
      
      const data = await res.json();
      console.log("🔍 Frontend Debug - Response data:", data);
      console.log("🔍 Frontend Debug - Data type:", typeof data);
      console.log("🔍 Frontend Debug - Data length:", Array.isArray(data) ? data.length : "Not array");
      
      setScraped(data);
      
      if (Array.isArray(data) && data.length > 0) {
        console.log("✅ Frontend Debug - Scraper successful, found", data.length, "items");
      } else {
        console.log("❌ Frontend Debug - Scraper returned empty or invalid data");
      }
    } catch (err) {
      console.error("❌ Frontend Debug - Scraper error:", err);
      alert("Scraper hatası: " + err.message);
    }
  };

  // 🔹 Ürünleri backend'den çek
  useEffect(() => {
    if (!token) return;
    
    const fetchData = async () => {
      setLoading(true);
      try {
        console.log("🔍 Products Debug - Fetching products for user");
        const res = await fetch("http://localhost:5000/products", {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const productsData = await res.json();
        console.log("🔍 Products Debug - Raw products data:", productsData);
        
        // Veriyi temizle ve sırala
        const cleanedProducts = Array.isArray(productsData) ? productsData : [];
        
        // En son eklenen ürünler önce gelsin
        const sortedProducts = cleanedProducts.sort((a, b) => 
          new Date(b.createdAt) - new Date(a.createdAt)
        );
        
        console.log("🔍 Products Debug - Cleaned and sorted products:", sortedProducts);
        setProducts(sortedProducts);
        
      } catch (err) {
        console.error("❌ Products Debug - Error fetching products:", err);
        setProducts([]); // Hata durumunda boş array set et
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [token]);

  // 🔹 Ürün ekleme
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newName) return alert("Ürün adı gerekli.");

    console.log("🔍 Debug - Token:", token);
    console.log("🔍 Debug - Ürün adı:", newName);
    console.log("🔍 Debug - Default fiyat:", newDefaultPrice);
    console.log("🔍 Debug - Default mağaza:", newDefaultStore);

    try {
      const requestBody = {
        name: newName,
        defaultPrice:
          newDefaultPrice !== "" ? parseFloat(newDefaultPrice) : null,
        defaultStore: newDefaultStore || null,
      };
      
      console.log("🔍 Debug - Request body:", requestBody);

      const res = await fetch("http://localhost:5000/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      console.log("🔍 Debug - Response status:", res.status);
      console.log("🔍 Debug - Response headers:", res.headers);

      const data = await res.json();
      console.log("🔍 Debug - Response data:", data);

      if (res.ok) {
        setProducts((prev) => [data, ...prev]);
        setNewName("");
        setNewDefaultPrice("");
        setNewDefaultStore("");
        alert("✅ Ürün başarıyla eklendi!");
      } else {
        console.error("❌ Backend error:", data);
        alert(data.message || "Ürün eklenemedi.");
      }
    } catch (err) {
      console.error("❌ Frontend error:", err);
      alert("Sunucu hatası: " + err.message);
    }
  };

  // 🔹 Fiyat ekleme
  const handleAddPrice = async (e) => {
    e.preventDefault();
    if (!selectedProductId || !storeName || !storePrice)
      return alert("Tüm alanları doldurun.");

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
        // fiyat eklendi → ürünleri tekrar çek
        const resProducts = await fetch("http://localhost:5000/products", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const productsData = await resProducts.json();
        setProducts(productsData);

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

  // 🗑️ Ürün silme fonksiyonu
  const handleDeleteProduct = async (productId, productName) => {
    // Onay iste
    const confirmDelete = window.confirm(
      `"${productName}" adlı ürünü sepetinizden kaldırmak istediğinizden emin misiniz?\n\nBu işlem geri alınamaz ve ürünün tüm fiyat geçmişi silinecektir.`
    );

    if (!confirmDelete) {
      return;
    }

    setDeletingProductId(productId);

    try {
      console.log("🗑️ Deleting product:", productId, productName);

      const res = await fetch(`http://localhost:5000/products/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        console.log("✅ Product deleted successfully:", data);

        // Ürünü listeden kaldır
        setProducts(prevProducts => 
          prevProducts.filter(p => p.id !== productId)
        );

        // Seçili ürünü temizle
        if (selectedProductId === productId.toString()) {
          setSelectedProductId("");
        }

        alert(`✅ "${productName}" sepetinizden kaldırıldı!`);
      } else {
        const errorData = await res.json();
        console.error("❌ Delete failed:", errorData);
        alert(`❌ Ürün silinemedi: ${errorData.message || 'Bilinmeyen hata'}`);
      }
    } catch (err) {
      console.error("❌ Delete error:", err);
      alert("❌ Ürün silinirken hata oluştu: " + err.message);
    } finally {
      setDeletingProductId(null);
    }
  };

  // 🔹 Her ürün için en ucuz fiyat
  const cheapestByProduct = (product) => {
    if (product.StorePrices && product.StorePrices.length > 0) {
      const min = product.StorePrices.reduce((a, b) =>
        Number(a.price) < Number(b.price) ? a : b
      );
      return {
        price: Number(min.price),
        storeName: min.storeName,
        url: min.url,
        source: "store",
      };
    }
    if (product.defaultPrice != null) {
      return {
        price: Number(product.defaultPrice),
        storeName: product.defaultStore || "Varsayılan",
        url: null,
        source: "default",
      };
    }
    return null;
  };

  // 🔹 Sepetin en ucuz toplamı
  const totalCheapest = () => {
    if (!products.length) return 0;
    let total = 0;
    for (const p of products) {
      const cheapest = cheapestByProduct(p);
      if (!cheapest) return null;
      total += cheapest.price;
    }
    return total;
  };

  if (loading) return (
    <div className="page-container">
      <div className="loading-container">
        <div className="loading-spinner-large"></div>
        <p className="loading-text">Sepetiniz yükleniyor...</p>
      </div>
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="container">
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <div style={{
              width: '3rem',
              height: '3rem',
              background: 'var(--white)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              boxShadow: 'var(--shadow-lg)'
            }}>
              🛒
            </div>
            <h1 style={{ 
              fontSize: '2.5rem', 
              fontWeight: '700',
              margin: 0
            }}>
              Sepetim
            </h1>
          </div>
          <p style={{ 
            fontSize: '1.125rem',
            opacity: 0.9,
            maxWidth: '500px',
            margin: '0 auto'
          }}>
            Ürünlerinizi yönetin, fiyatları takip edin ve en uygun seçenekleri keşfedin
          </p>
        </div>
      </div>

      <div className="page-content">

        {/* Sepet Özeti */}
        <div style={{
          background: 'var(--white)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow)',
          border: '1px solid var(--gray-200)',
          marginBottom: '2rem',
          overflow: 'hidden'
        }}>
          <div className="card-header">
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                color: 'var(--gray-900)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                margin: 0
              }}>
                <span>💰</span>
                Sepet Özeti
              </h2>
              <button
                onClick={() => {
                  setLoading(true);
                  const fetchData = async () => {
                    try {
                      console.log("🔄 Manual refresh - Fetching products");
                      const res = await fetch("http://localhost:5000/products", {
                        headers: { Authorization: `Bearer ${token}` },
                      });
                      
                      if (!res.ok) {
                        throw new Error(`HTTP error! status: ${res.status}`);
                      }
                      
                      const productsData = await res.json();
                      const cleanedProducts = Array.isArray(productsData) ? productsData : [];
                      const sortedProducts = cleanedProducts.sort((a, b) => 
                        new Date(b.createdAt) - new Date(a.createdAt)
                      );
                      
                      setProducts(sortedProducts);
                      console.log("🔄 Manual refresh - Products updated:", sortedProducts);
                      
                    } catch (err) {
                      console.error("❌ Manual refresh error:", err);
                      alert("Sepet verileri yenilenemedi: " + err.message);
                    } finally {
                      setLoading(false);
                    }
                  };
                  fetchData();
                }}
                className="btn-secondary"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem'
                }}
                disabled={loading}
              >
                {loading ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div className="loading-spinner" style={{ width: '1rem', height: '1rem' }}></div>
                    Yenileniyor...
                  </div>
                ) : (
                  <>
                    <span>🔄</span>
                    Sepeti Yenile
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="card-body">
            {products.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '3rem 2rem',
                color: 'var(--gray-500)'
              }}>
                <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>🛒</div>
                <h3 style={{ 
                  fontSize: '1.5rem', 
                  fontWeight: '600', 
                  marginBottom: '1rem',
                  color: 'var(--gray-700)'
                }}>
                  Sepetiniz Boş
                </h3>
                <p style={{ 
                  fontSize: '1rem',
                  marginBottom: '2rem',
                  maxWidth: '400px',
                  margin: '0 auto 2rem auto'
                }}>
                  Henüz sepetinizde ürün bulunmuyor. Ana sayfadan ürün arayarak sepetinize eklemeye başlayabilirsiniz.
                </p>
                <a 
                  href="/"
                  className="btn-primary"
                  style={{
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '1rem 2rem'
                  }}
                >
                  <span>🔍</span>
                  Ürün Aramaya Başla
                </a>
              </div>
            ) : totalCheapest() == null ? (
              <div style={{
                padding: '1rem',
                background: 'rgba(220, 38, 38, 0.1)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(220, 38, 38, 0.2)',
                color: 'var(--error)'
              }}>
                <p style={{ fontWeight: '500', marginBottom: '0.5rem' }}>
                  ⚠️ Eksik Fiyat Bilgisi
                </p>
                <p>
                  Her ürün için fiyat eklenmemiş. Eksik fiyatlar için fiyat girin
                  veya ürünlere varsayılan fiyat ekleyin.
                </p>
              </div>
            ) : (
              <div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem'
                }}>
                  <span style={{ fontSize: '1.125rem', color: 'var(--gray-700)' }}>
                    En Ucuz Toplam:
                  </span>
                  <span style={{
                    fontSize: '2rem',
                    fontWeight: '700',
                    color: 'var(--success)'
                  }}>
                    {totalCheapest().toFixed(2)} ₺
                  </span>
                </div>
                <div style={{
                  fontSize: '0.875rem',
                  color: 'var(--gray-500)',
                  textAlign: 'center',
                  padding: '0.75rem',
                  background: 'var(--gray-50)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  Bu tutar her ürün için en ucuz seçeneği baz alır
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Ürün Ekleme Formu */}
        <div style={{
          background: 'var(--white)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow)',
          border: '1px solid var(--gray-200)',
          marginBottom: '2rem',
          overflow: 'hidden'
        }}>
          <div className="card-header">
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              color: 'var(--gray-900)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}>
              <span>➕</span>
              Yeni Ürün Ekle
            </h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleAddProduct} style={{ marginBottom: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="productName">
                  Ürün Adı *
                </label>
                <input
                  id="productName"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="form-input"
                  placeholder="Örn: iPhone 15, Samsung TV, Nike Ayakkabı"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="defaultPrice">
                    Varsayılan Fiyat (₺)
                  </label>
                  <input
                    id="defaultPrice"
                    value={newDefaultPrice}
                    onChange={(e) => setNewDefaultPrice(e.target.value)}
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-input"
                    placeholder="0.00"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="defaultStore">
                    Varsayılan Mağaza
                  </label>
                  <input
                    id="defaultStore"
                    value={newDefaultStore}
                    onChange={(e) => setNewDefaultStore(e.target.value)}
                    className="form-input"
                    placeholder="Örn: Migros, Carrefour"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-primary form-button"
                style={{ marginBottom: '1rem' }}
              >
                <span>➕</span>
                Ürünü Sepete Ekle
              </button>
            </form>

            {/* Scraper Butonu */}
            <div style={{
              padding: '1rem',
              background: 'var(--extra-light-blue)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--light-blue)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.5rem'
              }}>
                <div>
                  <h3 style={{
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: 'var(--gray-900)',
                    marginBottom: '0.25rem'
                  }}>
                    🔍 Otomatik Fiyat Tarama
                  </h3>
                  <p style={{
                    fontSize: '0.875rem',
                    color: 'var(--gray-600)'
                  }}>
                    Ürün adını yazın ve tüm mağazalardan fiyatları otomatik olarak bulun
                  </p>
                </div>
                <button
                  onClick={handleScrape}
                  className="btn-secondary"
                  disabled={!newName.trim()}
                  style={{
                    padding: '0.75rem 1.5rem',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <span>🔍</span>
                  Fiyatları Tara
                </button>
              </div>
            </div>

            {/* Scraper Sonuçları */}
            {scraped.length > 0 && (
              <div style={{ marginTop: '1.5rem' }}>
                <h3 style={{
                  fontSize: '1.125rem',
                  fontWeight: '600',
                  color: 'var(--gray-900)',
                  marginBottom: '1rem'
                }}>
                  🎯 Bulunan Fiyatlar ({scraped.length} sonuç)
                </h3>
                <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
                  {scraped.map((item, idx) => (
                    <ScraperCard key={idx} item={item} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sepetteki Ürünler */}
        {products.length > 0 && (
          <div style={{
            background: 'var(--white)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow)',
            border: '1px solid var(--gray-200)',
            marginBottom: '2rem',
            overflow: 'hidden'
          }}>
            <div className="card-header">
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <h2 style={{
                  fontSize: '1.5rem',
                  fontWeight: '600',
                  color: 'var(--gray-900)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  margin: 0
                }}>
                  <span>📦</span>
                  Sepetinizdeki Ürünler ({products.length})
                </h2>
                <div style={{
                  fontSize: '0.875rem',
                  color: 'var(--gray-500)',
                  background: 'var(--gray-100)',
                  padding: '0.5rem 1rem',
                  borderRadius: 'var(--radius-md)'
                }}>
                  En yeni ürünler üstte
                </div>
              </div>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              <div className="product-grid" style={{ 
                padding: '1.5rem',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))'
              }}>
                {products.map((p) => {
                  const cheapest = cheapestByProduct(p);
                  return (
                    <div key={p.id} className="card" style={{ margin: 0 }}>
                      <div className="card-body">
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: '1rem'
                        }}>
                          <div style={{ flex: 1 }}>
                            <h3 style={{
                              fontSize: '1.125rem',
                              fontWeight: '600',
                              color: 'var(--gray-900)',
                              marginBottom: '0.5rem'
                            }}>
                              {p.name}
                            </h3>
                            <div style={{
                              display: 'flex',
                              gap: '0.5rem',
                              flexWrap: 'wrap',
                              marginBottom: '0.5rem'
                            }}>
                              <span style={{
                                fontSize: '0.75rem',
                                color: 'var(--gray-500)',
                                background: 'var(--gray-100)',
                                padding: '0.25rem 0.5rem',
                                borderRadius: 'var(--radius-sm)'
                              }}>
                                ID: {p.id}
                              </span>
                              {p.createdAt && (
                                <span style={{
                                  fontSize: '0.75rem',
                                  color: 'var(--primary-blue)',
                                  background: 'var(--extra-light-blue)',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: 'var(--radius-sm)'
                                }}>
                                  📅 {new Date(p.createdAt).toLocaleDateString('tr-TR')}
                                </span>
                              )}
                              {p.barcode && (
                                <span style={{
                                  fontSize: '0.75rem',
                                  color: 'var(--gray-500)',
                                  background: 'var(--gray-100)',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: 'var(--radius-sm)'
                                }}>
                                  Barkod: {p.barcode}
                                </span>
                              )}
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            {cheapest ? (
                              <div>
                                <div style={{
                                  fontSize: '1.5rem',
                                  fontWeight: '700',
                                  color: 'var(--success)',
                                  marginBottom: '0.25rem'
                                }}>
                                  {Number(cheapest.price).toFixed(2)} ₺
                                </div>
                                <div style={{
                                  fontSize: '0.875rem',
                                  color: 'var(--gray-600)',
                                  marginBottom: '0.25rem'
                                }}>
                                  {cheapest.storeName}
                                </div>
                                {cheapest.source === "default" && (
                                  <div style={{
                                    fontSize: '0.75rem',
                                    color: 'var(--warning)',
                                    background: 'rgba(217, 119, 6, 0.1)',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: 'var(--radius-sm)'
                                  }}>
                                    varsayılan fiyat
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div style={{
                                fontSize: '0.875rem',
                                color: 'var(--error)',
                                background: 'rgba(220, 38, 38, 0.1)',
                                padding: '0.5rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid rgba(220, 38, 38, 0.2)'
                              }}>
                                Fiyat bilgisi yok
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Ürün İşlemleri */}
                        <div style={{
                          marginTop: '1rem',
                          padding: '0.75rem',
                          background: 'var(--gray-50)',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--gray-200)'
                        }}>
                          <div style={{
                            display: 'flex',
                            gap: '0.5rem',
                            marginBottom: '0.75rem'
                          }}>
                            <button
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              disabled={deletingProductId === p.id}
                              style={{
                                flex: 1,
                                padding: '0.5rem 1rem',
                                background: deletingProductId === p.id ? 'var(--gray-300)' : 'var(--error)',
                                color: 'var(--white)',
                                border: 'none',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.875rem',
                                fontWeight: '500',
                                cursor: deletingProductId === p.id ? 'not-allowed' : 'pointer',
                                transition: 'var(--transition-fast)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem'
                              }}
                              onMouseEnter={(e) => {
                                if (deletingProductId !== p.id) {
                                  e.target.style.background = '#b91c1c';
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (deletingProductId !== p.id) {
                                  e.target.style.background = 'var(--error)';
                                }
                              }}
                            >
                              {deletingProductId === p.id ? (
                                <>
                                  <div className="loading-spinner" style={{ width: '0.875rem', height: '0.875rem' }}></div>
                                  Siliniyor...
                                </>
                              ) : (
                                <>
                                  <span>🗑️</span>
                                  Sepetten Kaldır
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Fiyat Geçmişi */}
                        <details style={{ marginTop: '1rem' }}>
                          <summary style={{
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            color: 'var(--primary-blue)',
                            cursor: 'pointer',
                            padding: '0.5rem',
                            background: 'var(--extra-light-blue)',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--light-blue)'
                          }}>
                            📊 Tüm Fiyatlar & Geçmiş ({p.StorePrices?.length || 0})
                          </summary>
                          <div style={{ marginTop: '0.75rem' }}>
                            {p.StorePrices && p.StorePrices.length > 0 ? (
                              <div style={{ display: 'grid', gap: '0.75rem' }}>
                                {p.StorePrices.map((sp) => (
                                  <div
                                    key={sp.id}
                                    style={{
                                      padding: '0.75rem',
                                      background: 'var(--gray-50)',
                                      borderRadius: 'var(--radius-md)',
                                      border: '1px solid var(--gray-200)'
                                    }}
                                  >
                                    <div style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      marginBottom: '0.25rem'
                                    }}>
                                      <span style={{
                                        fontWeight: '600',
                                        color: 'var(--gray-900)'
                                      }}>
                                        {sp.storeName}
                                      </span>
                                      <span style={{
                                        fontSize: '1.125rem',
                                        fontWeight: '600',
                                        color: 'var(--success)'
                                      }}>
                                        {Number(sp.price).toFixed(2)} ₺
                                      </span>
                                    </div>
                                    <div style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      fontSize: '0.75rem',
                                      color: 'var(--gray-500)'
                                    }}>
                                      <span>
                                        {new Date(sp.checkedAt).toLocaleDateString('tr-TR')} {new Date(sp.checkedAt).toLocaleTimeString('tr-TR')}
                                      </span>
                                      {sp.url && (
                                        <a
                                          href={sp.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="btn-secondary"
                                          style={{
                                            padding: '0.25rem 0.5rem',
                                            fontSize: '0.75rem',
                                            textDecoration: 'none'
                                          }}
                                        >
                                          🔗 Siteye Git
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div style={{
                                textAlign: 'center',
                                padding: '1rem',
                                color: 'var(--gray-500)',
                                fontSize: '0.875rem'
                              }}>
                                Bu ürüne ait fiyat geçmişi bulunmuyor
                              </div>
                            )}
                          </div>
                        </details>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Manuel Fiyat Ekleme Formu */}
        {products.length > 0 && (
          <div style={{
            background: 'var(--white)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow)',
            border: '1px solid var(--gray-200)',
            marginBottom: '2rem',
            overflow: 'hidden'
          }}>
            <div className="card-header">
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                color: 'var(--gray-900)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <span>💲</span>
                Manuel Fiyat Ekle
              </h2>
            </div>
            <div className="card-body">
              <form onSubmit={handleAddPrice}>
                <div className="form-group">
                  <label className="form-label" htmlFor="productSelect">
                    Ürün Seç *
                  </label>
                  <select
                    id="productSelect"
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="form-input"
                    required
                  >
                    <option value="">Hangi ürün için fiyat ekleyeceksiniz?</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="storeName">
                      Mağaza Adı *
                    </label>
                    <input
                      id="storeName"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="Örn: Migros, Carrefour, Teknosa"
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="storePrice">
                      Fiyat (₺) *
                    </label>
                    <input
                      id="storePrice"
                      value={storePrice}
                      onChange={(e) => setStorePrice(e.target.value)}
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className="form-input"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="storeUrl">
                    Ürün Sayfası URL'i (İsteğe Bağlı)
                  </label>
                  <input
                    id="storeUrl"
                    value={storeUrl}
                    onChange={(e) => setStoreUrl(e.target.value)}
                    placeholder="https://example.com/urun-sayfasi"
                    className="form-input"
                    type="url"
                  />
                  <p style={{
                    fontSize: '0.875rem',
                    color: 'var(--gray-500)',
                    marginTop: '0.25rem'
                  }}>
                    Ürünün satıldığı sayfa linkini ekleyebilirsiniz
                  </p>
                </div>

                <button 
                  type="submit" 
                  className="btn-primary form-button"
                  disabled={!selectedProductId || !storeName || !storePrice}
                >
                  <span>💲</span>
                  Fiyatı Kaydet
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;

