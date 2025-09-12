const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  console.log("🔍 Debug - authMiddleware called");
  console.log("🔍 Debug - Authorization header:", req.headers.authorization);
  
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;

  console.log("🔍 Debug - Extracted token:", token ? "Token exists" : "No token");

  if (!token) {
    console.log("❌ Debug - No token provided");
    return res.status(401).json({ error: "Token gerekli" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // { id, email }
    console.log("✅ Debug - Token decoded successfully:", decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.log("❌ Debug - Token verification failed:", err.message);
    return res.status(403).json({ error: "Geçersiz token" });
  }
}

module.exports = authMiddleware;

