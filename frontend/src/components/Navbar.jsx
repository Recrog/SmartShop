import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  return (
    <nav style={{ 
      background: 'linear-gradient(135deg, var(--primary-blue) 0%, var(--secondary-blue) 100%)',
      boxShadow: 'var(--shadow-lg)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
    }}>
      <div className="container">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1rem 0',
          minHeight: '80px'
        }}>
          {/* Logo */}
          <Link 
            to="/" 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              fontSize: '1.75rem',
              fontWeight: '700',
              color: 'var(--white)',
              textDecoration: 'none',
              transition: 'var(--transition-fast)'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'scale(1)';
            }}
          >
            <div style={{
              width: '2.5rem',
              height: '2.5rem',
              background: 'var(--white)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              boxShadow: 'var(--shadow)'
            }}>
              🛍️
            </div>
            <span>SmartShop</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2rem'
          }} className="hidden md:flex">
            {token ? (
              <>
                <Link 
                  to="/" 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: 'var(--white)',
                    textDecoration: 'none',
                    fontWeight: '500',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    transition: 'var(--transition-fast)',
                    background: isActiveLink('/') ? 'rgba(255, 255, 255, 0.15)' : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActiveLink('/')) {
                      e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActiveLink('/')) {
                      e.target.style.background = 'transparent';
                    }
                  }}
                >
                  <span>🔍</span>
                  Ara
                </Link>
                <Link 
                  to="/sepetim" 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: 'var(--white)',
                    textDecoration: 'none',
                    fontWeight: '500',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    transition: 'var(--transition-fast)',
                    background: isActiveLink('/sepetim') || isActiveLink('/products') ? 'rgba(255, 255, 255, 0.15)' : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActiveLink('/sepetim') && !isActiveLink('/products')) {
                      e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActiveLink('/sepetim') && !isActiveLink('/products')) {
                      e.target.style.background = 'transparent';
                    }
                  }}
                >
                  <span>🛒</span>
                  Sepetim
                </Link>
                <Link 
                  to="/profile" 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: 'var(--white)',
                    textDecoration: 'none',
                    fontWeight: '500',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    transition: 'var(--transition-fast)',
                    background: isActiveLink('/profile') ? 'rgba(255, 255, 255, 0.15)' : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActiveLink('/profile')) {
                      e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActiveLink('/profile')) {
                      e.target.style.background = 'transparent';
                    }
                  }}
                >
                  <span>👤</span>
                  Profil
                </Link>
                <button
                  onClick={handleLogout}
                  className="btn-secondary"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: 'var(--white)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    padding: '0.5rem 1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <span>🚪</span>
                  Çıkış
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  style={{
                    color: 'var(--white)',
                    textDecoration: 'none',
                    fontWeight: '500',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    transition: 'var(--transition-fast)',
                    background: isActiveLink('/login') ? 'rgba(255, 255, 255, 0.15)' : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActiveLink('/login')) {
                      e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActiveLink('/login')) {
                      e.target.style.background = 'transparent';
                    }
                  }}
                >
                  Giriş Yap
                </Link>
                <Link 
                  to="/register" 
                  className="btn-warning"
                  style={{
                    background: 'var(--warning)',
                    color: 'var(--white)',
                    textDecoration: 'none',
                    padding: '0.75rem 1.5rem',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: '600',
                    boxShadow: 'var(--shadow)',
                    border: 'none'
                  }}
                >
                  Kayıt Ol
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={toggleMobileMenu}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '2.5rem',
              height: '2.5rem',
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              color: 'var(--white)',
              cursor: 'pointer',
              transition: 'var(--transition-fast)'
            }}
            className="md:hidden"
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.1)';
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12h18M3 6h18M3 18h18"/>
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div style={{
            display: 'block',
            background: 'rgba(0, 0, 0, 0.1)',
            borderRadius: 'var(--radius-lg)',
            padding: '1rem',
            marginBottom: '1rem',
            backdropFilter: 'blur(10px)'
          }} className="md:hidden">
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              {token ? (
                <>
                  <Link 
                    to="/" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      color: 'var(--white)',
                      textDecoration: 'none',
                      fontWeight: '500',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      transition: 'var(--transition-fast)',
                      background: isActiveLink('/') ? 'rgba(255, 255, 255, 0.15)' : 'transparent'
                    }}
                  >
                    <span>🔍</span>
                    Ara
                  </Link>
                  <Link 
                    to="/sepetim" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      color: 'var(--white)',
                      textDecoration: 'none',
                      fontWeight: '500',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      transition: 'var(--transition-fast)',
                      background: isActiveLink('/sepetim') || isActiveLink('/products') ? 'rgba(255, 255, 255, 0.15)' : 'transparent'
                    }}
                  >
                    <span>🛒</span>
                    Sepetim
                  </Link>
                  <Link 
                    to="/profile" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      color: 'var(--white)',
                      textDecoration: 'none',
                      fontWeight: '500',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      transition: 'var(--transition-fast)',
                      background: isActiveLink('/profile') ? 'rgba(255, 255, 255, 0.15)' : 'transparent'
                    }}
                  >
                    <span>👤</span>
                    Profil
                  </Link>
                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      color: 'var(--white)',
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontWeight: '500',
                      fontSize: '1rem',
                      textAlign: 'left',
                      transition: 'var(--transition-fast)'
                    }}
                  >
                    <span>🚪</span>
                    Çıkış
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      color: 'var(--white)',
                      textDecoration: 'none',
                      fontWeight: '500',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      transition: 'var(--transition-fast)',
                      background: isActiveLink('/login') ? 'rgba(255, 255, 255, 0.15)' : 'transparent'
                    }}
                  >
                    Giriş Yap
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      background: 'var(--warning)',
                      color: 'var(--white)',
                      textDecoration: 'none',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      fontWeight: '600',
                      textAlign: 'center',
                      marginTop: '0.5rem'
                    }}
                  >
                    Kayıt Ol
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;


/*

Şimdi. 1. olarak : Fiyatlar en ucuzdan gösterilmeli ararken, 2. olarak sistem tasarımı açısından aşırı önemli bu kısım,
 Ben bir ürünü sepete eklediğimde, O ürün ----




*/ 


