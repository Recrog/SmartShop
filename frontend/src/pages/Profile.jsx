import React, { useEffect, useState } from "react";
import axios from "axios";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:5000/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data);
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          // token geçersiz/eksik → login'e
          window.location.href = "/login";
          return;
        }
        setErrMsg(err?.response?.data?.error || "Profil yüklenemedi.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) return (
    <div className="page-container">
      <div className="loading-container">
        <div className="loading-spinner-large"></div>
        <p className="loading-text">Profil bilgileriniz yükleniyor...</p>
      </div>
    </div>
  );
  
  if (errMsg) return (
    <div className="page-container">
      <div className="page-content">
        <div style={{
          textAlign: 'center',
          padding: '4rem 2rem',
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>❌</div>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: '600',
            color: 'var(--error)',
            marginBottom: '1rem'
          }}>
            Profil Yüklenemedi
          </h2>
          <p style={{ color: 'var(--gray-600)', marginBottom: '2rem' }}>
            {errMsg}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Tekrar Dene
          </button>
        </div>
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
              👤
            </div>
            <h1 style={{ 
              fontSize: '2.5rem', 
              fontWeight: '700',
              margin: 0
            }}>
              Profil
            </h1>
          </div>
          <p style={{ 
            fontSize: '1.125rem',
            opacity: 0.9,
            maxWidth: '500px',
            margin: '0 auto'
          }}>
            Hesap bilgilerinizi görüntüleyin ve yönetin
          </p>
        </div>
      </div>

      <div className="page-content" style={{ 
        display: 'flex', 
        alignItems: 'flex-start', 
        justifyContent: 'center',
        minHeight: 'calc(100vh - 400px)'
      }}>
        <div style={{ maxWidth: '600px', width: '100%' }}>
          <div className="card">
            <div className="card-header">
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                color: 'var(--gray-900)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <span>ℹ️</span>
                Hesap Bilgileri
              </h2>
            </div>
            <div className="card-body">
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  background: 'var(--gray-50)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--gray-200)'
                }}>
                  <div style={{
                    width: '3rem',
                    height: '3rem',
                    background: 'var(--primary-blue)',
                    color: 'var(--white)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.25rem',
                    fontWeight: '600'
                  }}>
                    {user.email.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>
                      Kullanıcı ID
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: '500', color: 'var(--gray-900)' }}>
                      #{user.id}
                    </div>
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  background: 'var(--gray-50)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--gray-200)'
                }}>
                  <div style={{
                    width: '3rem',
                    height: '3rem',
                    background: 'var(--success)',
                    color: 'var(--white)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.25rem'
                  }}>
                    📧
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>
                      Email Adresi
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: '500', color: 'var(--gray-900)' }}>
                      {user.email}
                    </div>
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  background: 'var(--gray-50)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--gray-200)'
                }}>
                  <div style={{
                    width: '3rem',
                    height: '3rem',
                    background: 'var(--warning)',
                    color: 'var(--white)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.25rem'
                  }}>
                    📅
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>
                      Kayıt Tarihi
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: '500', color: 'var(--gray-900)' }}>
                      {new Date(user.createdAt).toLocaleDateString('tr-TR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>
                      {Math.floor((new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24))} gün önce katıldınız
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
