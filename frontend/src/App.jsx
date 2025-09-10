import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";

// Pages
import Register from "./pages/Register";
import Login from "./pages/Login";
import Products from "./pages/Products";
import Profile from "./pages/Profile";

// Components
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Basit ana sayfa
function Home() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">SmartShop</h1>
      <p className="mb-4">Akıllı Alışveriş Listesi & Fiyat Takipçisi</p>
      <div className="space-x-3">
        <Link className="underline text-blue-600" to="/register">
          Kayıt Ol
        </Link>
        <Link className="underline text-green-600" to="/login">
          Giriş Yap
        </Link>
        <Link className="underline" to="/products">
          Ürünlerim
        </Link>
        <Link className="underline" to="/profile">
          Profilim
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />

        {/* herkese açık */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* korumalı */}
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

        {/* 404 */}
        <Route path="*" element={<div className="p-6">Sayfa bulunamadı.</div>} />
      </Routes>
    </Router>
  );
}
