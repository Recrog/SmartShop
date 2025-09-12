import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Pages
import Register from "./pages/Register";
import Login from "./pages/Login";
import Products from "./pages/Products";
import Profile from "./pages/Profile";
import Search from "./pages/Search";

// Components
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Styles
import "./App.css";

export default function App() {
  return (
    <Router>
      <div id="root">
        <Navbar />
        <main>
          <Routes>
            {/* Ana sayfa - Arama sayfası (herkese açık) */}
            <Route path="/" element={<Search />} />

            {/* Kimlik doğrulama sayfaları */}
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />

            {/* Korumalı sayfalar */}
            <Route
              path="/sepetim"
              element={
                <ProtectedRoute>
                  <Products />
                </ProtectedRoute>
              }
            />
            <Route
              path="/products"
              element={
                <ProtectedRoute>
                  <Products />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* 404 Sayfa Bulunamadı */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

// 404 Sayfası Komponenti
function NotFoundPage() {
  return (
    <div className="page-container">
      <div className="page-content">
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h1 className="empty-state-title">
            Sayfa Bulunamadı
          </h1>
          <p className="empty-state-description">
            Aradığınız sayfa mevcut değil veya taşınmış olabilir.
          </p>
          <div style={{ marginTop: '2rem' }}>
            <a 
              href="/" 
              className="btn-primary"
              style={{
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.5rem'
              }}
            >
              <span>🏠</span>
              Ana Sayfaya Dön
            </a>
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
