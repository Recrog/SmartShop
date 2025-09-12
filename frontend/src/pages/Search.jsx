import React, { useState } from "react";
import ScraperCard from "../components/ScraperCard";

function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const token = localStorage.getItem("token");

  // 🔍 Ürün arama fonksiyonu
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      alert("Lütfen aranacak ürünü yazın!");
      return;
    }

    setLoading(true);
    setHasSearched(true);
    
    try {
      const url = `http://localhost:5000/scrape?name=${encodeURIComponent(searchQuery)}`;
      console.log("🔍 Searching for:", searchQuery);
      
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const data = await res.json();
      console.log("🔍 Search results:", data);
      
      // Fiyatlara göre en ucuzdan pahalıya sırala
      const sortedData = Array.isArray(data) 
        ? data.sort((a, b) => (a.price || 0) - (b.price || 0))
        : [];
      
      console.log("🔍 Sorted results (cheapest first):", sortedData);
      setSearchResults(sortedData);
    } catch (err) {
      console.error("❌ Search error:", err);
      alert("Arama sırasında hata oluştu: " + err.message);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // 🛒 Sepete ekleme fonksiyonu (gruplu ürün için)
  const addToCart = async (productGroup) => {
    if (!token) {
      alert("Sepete eklemek için giriş yapmalısınız!");
      return;
    }

    try {
      console.log("🛒 AddToCart Debug - Adding product group:", productGroup);
      
      // Önce ana ürünü products tablosuna ekle
      const productPayload = {
        name: productGroup.title,
        defaultPrice: productGroup.cheapestPrice,
        defaultStore: productGroup.cheapestStore,
      };
      
      console.log("🛒 AddToCart Debug - Product payload:", productPayload);
      
      const productRes = await fetch("http://localhost:5000/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productPayload),
      });

      if (productRes.ok) {
        const newProduct = await productRes.json();
        console.log("🛒 AddToCart Debug - New product created:", newProduct);
        
        // Tüm mağaza fiyatlarını ekle
        if (productGroup.products && Array.isArray(productGroup.products)) {
          console.log("🛒 AddToCart Debug - Adding store prices:", productGroup.products);
          
          for (const variant of productGroup.products) {
            try {
              const pricePayload = {
                productId: newProduct.id,
                storeName: variant.storeName,
                url: variant.url,
                price: variant.price,
              };
              
              console.log("🛒 AddToCart Debug - Adding price:", pricePayload);
              
              const priceRes = await fetch("http://localhost:5000/prices", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(pricePayload),
              });
              
              if (!priceRes.ok) {
                console.error("❌ AddToCart Debug - Failed to add price:", await priceRes.text());
              }
            } catch (priceErr) {
              console.error("❌ AddToCart Debug - Price addition error:", priceErr);
            }
          }
        }

        alert(`✅ "${productGroup.title}" sepetinize eklendi! (${productGroup.storeCount || 1} mağaza fiyatı ile)`);
        
        // Başarılı ekleme sonrası search results'ı temizle
        setTimeout(() => {
          setSearchResults([]);
          setHasSearched(false);
          setSearchQuery("");
        }, 1000);
        
      } else {
        const errorText = await productRes.text();
        console.error("❌ AddToCart Debug - Product creation failed:", errorText);
        alert("Ürün sepete eklenirken hata oluştu: " + errorText);
      }
    } catch (err) {
      console.error("❌ Add to cart error:", err);
      alert("Sepete ekleme hatası: " + err.message);
    }
  };

  return (
    <div className="page-container">
      {/* Hero Section */}
      <div className="page-header">
        <div className="container">
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            gap: '1rem',
            marginBottom: '2rem'
          }}>
            <div style={{
              width: '4rem',
              height: '4rem',
              background: 'var(--white)',
              borderRadius: 'var(--radius-xl)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              boxShadow: 'var(--shadow-xl)'
            }}>
              🛍️
            </div>
            <div>
              <h1 style={{ 
                fontSize: 'clamp(2.5rem, 5vw, 4rem)', 
                fontWeight: '700',
                margin: 0,
                lineHeight: 1.1
              }}>
                SmartShop
              </h1>
              <p style={{ 
                fontSize: 'clamp(1rem, 2.5vw, 1.5rem)',
                opacity: 0.9,
                margin: 0,
                fontWeight: '500'
              }}>
                En uygun fiyatları bulun, akıllıca alışveriş yapın
              </p>
            </div>
          </div>
          
          {/* Ana Arama Kutusu */}
          <div className="search-container">
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem' }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Aradığınız ürünü yazın... (örn: iPhone, laptop, ayakkabı)"
                className="search-input"
                disabled={loading}
                style={{
                  color: 'var(--gray-800)'
                }}
              />
              <button
                type="submit"
                disabled={loading || !searchQuery.trim()}
                className="search-button"
              >
                {loading ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div className="loading-spinner" style={{ width: '1.25rem', height: '1.25rem', borderWidth: '2px' }}></div>
                    Arıyor...
                  </div>
                ) : (
                  <>
                    <span>🔍</span>
                    Ara
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Quick search suggestions */}
          {!hasSearched && (
            <div style={{ 
              marginTop: '2rem',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem',
              justifyContent: 'center'
            }}>
              <span style={{ 
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: '0.9rem',
                fontWeight: '500'
              }}>
                Popüler aramalar:
              </span>
              {['iPhone', 'Laptop', 'Ayakkabı', 'Televizyon', 'Kulaklık'].map(term => (
                <button
                  key={term}
                  onClick={() => {
                    setSearchQuery(term);
                    handleSearch({ preventDefault: () => {} });
                  }}
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    color: 'var(--white)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-lg)',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'var(--transition-fast)',
                    backdropFilter: 'blur(10px)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.25)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Arama Sonuçları */}
      <div className="page-content">
        {loading && (
          <div className="loading-container">
            <div className="loading-spinner-large"></div>
            <p className="loading-text">En iyi fiyatlar aranıyor...</p>
            <p style={{ 
              fontSize: '0.875rem', 
              color: 'var(--gray-500)', 
              marginTop: '0.5rem' 
            }}>
              Birden fazla mağazadan veri toplanıyor
            </p>
          </div>
        )}

        {!loading && hasSearched && searchResults.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">😔</div>
            <h3 className="empty-state-title">
              Sonuç bulunamadı
            </h3>
            <p className="empty-state-description">
              "{searchQuery}" için ürün bulunamadı. Farklı anahtar kelimeler deneyin veya daha genel terimler kullanın.
            </p>
            <div style={{ marginTop: '2rem' }}>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setHasSearched(false);
                  setSearchResults([]);
                }}
                className="btn-secondary"
                style={{ padding: '0.75rem 1.5rem' }}
              >
                Yeni Arama Yap
              </button>
            </div>
          </div>
        )}

        {!loading && searchResults.length > 0 && (
          <div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '2rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div>
                <h2 style={{
                  fontSize: '1.875rem',
                  fontWeight: '700',
                  color: 'var(--gray-900)',
                  marginBottom: '0.25rem'
                }}>
                  "{searchQuery}" için {searchResults.length} sonuç bulundu
                </h2>
                <p style={{
                  fontSize: '0.875rem',
                  color: 'var(--gray-500)'
                }}>
                  Fiyatlar güncel değildir, karşılaştırma amaçlıdır • En ucuzdan pahalıya sıralanmıştır
                </p>
              </div>
              <div style={{
                display: 'flex',
                gap: '0.75rem',
                alignItems: 'center'
              }}>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setHasSearched(false);
                    setSearchResults([]);
                  }}
                  className="btn-secondary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                >
                  Yeni Arama
                </button>
              </div>
            </div>

            {/* Sonuç Kartları - Gruplu Ürünler */}
            <div className="product-grid">
              {searchResults.map((productGroup, idx) => (
                <div key={idx} className="product-card">
                  {/* En Ucuz Badge */}
                  {idx === 0 && (
                    <div className="badge badge-best">
                      EN UCUZ
                    </div>
                  )}
                  
                  {/* Mağaza Sayısı Badge */}
                  {productGroup.storeCount > 1 && (
                    <div className="badge badge-stores">
                      {productGroup.storeCount} mağaza
                    </div>
                  )}

                  {/* Ürün Resmi */}
                  <div style={{
                    width: '100%',
                    height: '200px',
                    background: 'var(--gray-100)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {productGroup.image ? (
                      <img 
                        src={productGroup.image} 
                        alt={productGroup.title}
                        className="product-image"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: 'var(--transition)'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.parentNode.innerHTML = '<div style="color: var(--gray-400); font-size: 2rem;">📦</div>';
                        }}
                      />
                    ) : (
                      <div style={{ color: 'var(--gray-400)', fontSize: '2rem' }}>📦</div>
                    )}
                  </div>

                  {/* Ürün Bilgileri */}
                  <div className="product-content">
                    <h3 className="product-title">
                      {productGroup.title}
                    </h3>
                    
                    {/* Marka ve Model */}
                    {(productGroup.brand || productGroup.model) && (
                      <div style={{
                        display: 'flex',
                        gap: '0.5rem',
                        marginBottom: '0.75rem',
                        flexWrap: 'wrap'
                      }}>
                        {productGroup.brand && (
                          <span style={{
                            background: 'var(--gray-100)',
                            color: 'var(--gray-700)',
                            padding: '0.25rem 0.5rem',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.75rem',
                            fontWeight: '500'
                          }}>
                            {productGroup.brand.toUpperCase()}
                          </span>
                        )}
                        {productGroup.model && (
                          <span style={{
                            background: 'var(--light-blue)',
                            color: 'var(--primary-blue)',
                            padding: '0.25rem 0.5rem',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.75rem',
                            fontWeight: '500'
                          }}>
                            {productGroup.model.toUpperCase()}
                          </span>
                        )}
                      </div>
                    )}
                    
                    <div style={{ marginBottom: '1rem' }}>
                      <div className="product-price">
                        {productGroup.cheapestPrice.toFixed(2)} ₺
                      </div>
                      <div className="product-store">
                        {productGroup.cheapestStore}
                        {productGroup.storeCount > 1 && (
                          <span style={{ color: 'var(--primary-blue)', marginLeft: '0.25rem' }}>
                            (+{productGroup.storeCount - 1} mağaza daha)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Fiyat Aralığı (birden fazla mağaza varsa) */}
                    {productGroup.storeCount > 1 && productGroup.products.length > 1 && (
                      <div style={{
                        fontSize: '0.75rem',
                        color: 'var(--gray-500)',
                        marginBottom: '1rem',
                        padding: '0.5rem',
                        background: 'var(--gray-50)',
                        borderRadius: 'var(--radius-sm)'
                      }}>
                        En pahalı: {Math.max(...productGroup.products.map(p => p.price)).toFixed(2)} ₺
                        <br />
                        Fark: {(Math.max(...productGroup.products.map(p => p.price)) - productGroup.cheapestPrice).toFixed(2)} ₺
                      </div>
                    )}

                    {/* Aksiyon Butonları */}
                    <div className="product-actions">
                      <button
                        onClick={() => addToCart(productGroup)}
                        className="btn-primary"
                        disabled={!token}
                        title={!token ? "Sepete eklemek için giriş yapın" : ""}
                      >
                        <span>🛒</span>
                        Sepete Ekle
                      </button>
                      
                      {productGroup.cheapestUrl && (
                        <a
                          href={productGroup.cheapestUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary"
                        >
                          <span>🔗</span>
                          Siteye Git
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Statistics */}
            {searchResults.length > 0 && (
              <div style={{
                marginTop: '3rem',
                padding: '2rem',
                background: 'var(--extra-light-blue)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--light-blue)',
                textAlign: 'center'
              }}>
                <h3 style={{
                  fontSize: '1.25rem',
                  fontWeight: '600',
                  color: 'var(--gray-900)',
                  marginBottom: '1rem'
                }}>
                  📊 Arama İstatistikleri
                </h3>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  fontSize: '0.875rem',
                  color: 'var(--gray-700)'
                }}>
                  <div>
                    <strong>{searchResults.length}</strong> farklı ürün bulundu
                  </div>
                  <div>
                    <strong>{searchResults.reduce((acc, p) => acc + p.storeCount, 0)}</strong> mağaza karşılaştırıldı
                  </div>
                  <div>
                    <strong>{Math.min(...searchResults.map(p => p.cheapestPrice)).toFixed(2)} ₺</strong> en düşük fiyat
                  </div>
                  <div>
                    <strong>{Math.max(...searchResults.map(p => p.cheapestPrice)).toFixed(2)} ₺</strong> en yüksek fiyat
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* İlk ziyaret mesajı */}
        {!hasSearched && !loading && (
          <div className="empty-state">
            <div className="empty-state-icon">🛍️</div>
            <h3 className="empty-state-title">
              SmartShop'a Hoş Geldiniz!
            </h3>
            <p className="empty-state-description">
              Yukarıdaki arama kutusunu kullanarak istediğiniz ürünü arayın. 
              En uygun fiyatları bulup sepetinize ekleyin.
            </p>
            
            {/* Features showcase */}
            <div style={{
              marginTop: '3rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '2rem',
              maxWidth: '800px'
            }}>
              <div style={{
                padding: '1.5rem',
                background: 'var(--white)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔍</div>
                <h4 style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Akıllı Arama</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                  Binlerce üründe anlık fiyat karşılaştırması yapın
                </p>
              </div>
              <div style={{
                padding: '1.5rem',
                background: 'var(--white)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>💰</div>
                <h4 style={{ fontWeight: '600', marginBottom: '0.5rem' }}>En Uygun Fiyat</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                  En ucuz seçenekleri otomatik olarak öne çıkarıyoruz
                </p>
              </div>
              <div style={{
                padding: '1.5rem',
                background: 'var(--white)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🛒</div>
                <h4 style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Kişisel Sepet</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                  Beğendiğiniz ürünleri sepetinizde toplayın ve takip edin
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Search;

