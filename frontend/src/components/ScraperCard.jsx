import React from "react";

function ScraperCard({ item }) {
  return (
    <div className="product-card" style={{ margin: 0 }}>
      {/* Ürün Resmi */}
      <div style={{
        width: '100%',
        height: '180px',
        background: 'var(--gray-100)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        marginBottom: '1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {item.image ? (
          <img
            src={item.image}
            alt={item.title}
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
        <h3 className="product-title" style={{
          marginBottom: '0.75rem',
          minHeight: '2.5rem',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>
          {item.title}
        </h3>

        {/* Fiyat */}
        <div style={{ marginBottom: '0.75rem' }}>
          <div className="product-price">
            {item.price?.toFixed(2) || '0.00'} ₺
          </div>
        </div>

        {/* Rating */}
        {item.rating && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            marginBottom: '0.75rem',
            fontSize: '0.875rem',
            color: 'var(--warning)'
          }}>
            <span>⭐</span>
            <span style={{ fontWeight: '500' }}>{item.rating}</span>
          </div>
        )}

        {/* Mağaza */}
        <div className="product-store" style={{ marginBottom: '1rem' }}>
          {item.storeName}
        </div>

        {/* Aksiyon Butonu */}
        <div className="product-actions">
          {item.url ? (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
              style={{
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                width: '100%'
              }}
            >
              <span>🔗</span>
              Siteye Git
            </a>
          ) : (
            <div style={{
              padding: '0.75rem',
              background: 'var(--gray-100)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--gray-500)',
              textAlign: 'center',
              fontSize: '0.875rem'
            }}>
              Link mevcut değil
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ScraperCard;