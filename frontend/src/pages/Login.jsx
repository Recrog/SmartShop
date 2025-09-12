import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/");
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("http://localhost:5000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        setMessage("✅ Giriş başarılı! Yönlendiriliyorsunuz...");
        setTimeout(() => {
          navigate("/");
        }, 1500);
      } else {
        setMessage(data.message || "❌ Giriş başarısız.");
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Sunucuya bağlanılamadı.");
    } finally {
      setLoading(false);
    }
  };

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
              🔐
            </div>
            <h1 style={{ 
              fontSize: '2.5rem', 
              fontWeight: '700',
              margin: 0
            }}>
              Giriş Yap
            </h1>
          </div>
          <p style={{ 
            fontSize: '1.125rem',
            opacity: 0.9,
            maxWidth: '500px',
            margin: '0 auto'
          }}>
            SmartShop hesabınıza giriş yapın ve en uygun fiyatları keşfedin
          </p>
        </div>
      </div>

      <div className="page-content" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        minHeight: 'calc(100vh - 400px)'
      }}>
        <div className="form-container">
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Adresi
              </label>
              <input
                id="email"
                type="email"
                placeholder="ornek@email.com"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Şifre
              </label>
              <input
                id="password"
                type="password"
                placeholder="Şifrenizi girin"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            {message && (
              <div style={{
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.5rem',
                fontSize: '0.9rem',
                fontWeight: '500',
                background: message.includes('✅') 
                  ? 'rgba(5, 150, 105, 0.1)' 
                  : 'rgba(220, 38, 38, 0.1)',
                color: message.includes('✅') 
                  ? 'var(--success)' 
                  : 'var(--error)',
                border: `1px solid ${message.includes('✅') 
                  ? 'rgba(5, 150, 105, 0.2)' 
                  : 'rgba(220, 38, 38, 0.2)'}`
              }}>
                {message}
              </div>
            )}

            <button
              type="submit"
              className="form-button btn-primary"
              disabled={loading}
            >
              {loading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div className="loading-spinner" style={{ width: '1rem', height: '1rem' }}></div>
                  Giriş yapılıyor...
                </div>
              ) : (
                <>
                  <span>🔐</span>
                  Giriş Yap
                </>
              )}
            </button>
          </form>

          <div style={{
            marginTop: '2rem',
            textAlign: 'center',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--gray-200)'
          }}>
            <p style={{ 
              color: 'var(--gray-600)',
              marginBottom: '1rem'
            }}>
              Henüz hesabınız yok mu?
            </p>
            <Link 
              to="/register" 
              className="btn-secondary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                textDecoration: 'none',
                padding: '0.75rem 1.5rem'
              }}
            >
              <span>✨</span>
              Ücretsiz Hesap Oluştur
            </Link>
          </div>

          <div style={{
            marginTop: '2rem',
            textAlign: 'center',
            fontSize: '0.875rem',
            color: 'var(--gray-500)'
          }}>
            <p>
              Giriş yaparak{' '}
              <a href="#" style={{ color: 'var(--primary-blue)' }}>
                Kullanım Şartları
              </a>
              {' '}ve{' '}
              <a href="#" style={{ color: 'var(--primary-blue)' }}>
                Gizlilik Politikası
              </a>
              'nı kabul etmiş olursunuz.
            </p>
          </div>
        </div>
      </div>

      {/* Background decoration */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: -1,
        background: `
          radial-gradient(circle at 20% 50%, rgba(37, 99, 235, 0.05) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(30, 64, 175, 0.05) 0%, transparent 50%),
          radial-gradient(circle at 40% 80%, rgba(96, 165, 250, 0.05) 0%, transparent 50%)
        `
      }} />
    </div>
  );
}

export default Login;
