import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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

  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setMessage("❌ Şifreler eşleşmiyor.");
      return;
    }
    
    if (password.length < 6) {
      setMessage("❌ Şifre en az 6 karakter olmalıdır.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("http://localhost:5000/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz...");
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setMessage(data.message || "❌ Kayıt başarısız.");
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
              ✨
            </div>
            <h1 style={{ 
              fontSize: '2.5rem', 
              fontWeight: '700',
              margin: 0
            }}>
              Kayıt Ol
            </h1>
          </div>
          <p style={{ 
            fontSize: '1.125rem',
            opacity: 0.9,
            maxWidth: '500px',
            margin: '0 auto'
          }}>
            Ücretsiz hesap oluşturun ve akıllı alışverişin keyfini çıkarın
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
          <form onSubmit={handleRegister}>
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
              <p style={{
                fontSize: '0.875rem',
                color: 'var(--gray-500)',
                marginTop: '0.25rem'
              }}>
                Bu email adresi ile giriş yapacaksınız
              </p>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Şifre
              </label>
              <input
                id="password"
                type="password"
                placeholder="En az 6 karakter"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">
                Şifre Tekrar
              </label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Şifrenizi tekrar girin"
                className="form-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
                style={{
                  borderColor: confirmPassword && password !== confirmPassword 
                    ? 'var(--error)' 
                    : confirmPassword && password === confirmPassword
                    ? 'var(--success)'
                    : 'var(--gray-300)'
                }}
              />
              {confirmPassword && password !== confirmPassword && (
                <p style={{
                  fontSize: '0.875rem',
                  color: 'var(--error)',
                  marginTop: '0.25rem'
                }}>
                  Şifreler eşleşmiyor
                </p>
              )}
              {confirmPassword && password === confirmPassword && (
                <p style={{
                  fontSize: '0.875rem',
                  color: 'var(--success)',
                  marginTop: '0.25rem'
                }}>
                  ✓ Şifreler eşleşiyor
                </p>
              )}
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
              disabled={loading || password !== confirmPassword || password.length < 6}
            >
              {loading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div className="loading-spinner" style={{ width: '1rem', height: '1rem' }}></div>
                  Hesap oluşturuluyor...
                </div>
              ) : (
                <>
                  <span>✨</span>
                  Ücretsiz Hesap Oluştur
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
              Zaten hesabınız var mı?
            </p>
            <Link 
              to="/login" 
              className="btn-secondary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                textDecoration: 'none',
                padding: '0.75rem 1.5rem'
              }}
            >
              <span>🔐</span>
              Giriş Yap
            </Link>
          </div>

          <div style={{
            marginTop: '2rem',
            textAlign: 'center',
            fontSize: '0.875rem',
            color: 'var(--gray-500)'
          }}>
            <p>
              Hesap oluşturarak{' '}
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

          {/* Features */}
          <div style={{
            marginTop: '2rem',
            padding: '1.5rem',
            background: 'var(--extra-light-blue)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--light-blue)'
          }}>
            <h3 style={{
              fontSize: '1rem',
              fontWeight: '600',
              color: 'var(--gray-900)',
              marginBottom: '1rem',
              textAlign: 'center'
            }}>
              SmartShop'un Avantajları
            </h3>
            <div style={{
              display: 'grid',
              gap: '0.75rem',
              fontSize: '0.875rem',
              color: 'var(--gray-700)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>🔍</span>
                <span>Binlerce üründe fiyat karşılaştırması</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>💰</span>
                <span>En uygun fiyatları otomatik bulma</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>🛒</span>
                <span>Kişisel sepet ve takip sistemi</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>📱</span>
                <span>Mobil uyumlu tasarım</span>
              </div>
            </div>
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

export default Register;