import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="bg-blue-600 text-white px-6 py-3 flex justify-between items-center">
      <div className="font-bold text-lg">
        <Link to="/">SmartShop</Link>
      </div>
      <div className="space-x-4">
        {token ? (
          <>
            <Link to="/products" className="hover:underline">
              Ürünler
            </Link>
            <Link to="/profile" className="hover:underline">
              Profil
            </Link>
            <button
              onClick={handleLogout}
              className="bg-red-500 px-3 py-1 rounded hover:bg-red-700"
            >
              Çıkış
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:underline">
              Giriş
            </Link>
            <Link to="/register" className="hover:underline">
              Kayıt Ol
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
