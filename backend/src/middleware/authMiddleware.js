const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;

  if (!token) return res.status(401).json({ error: "Token gerekli" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // { id, email }
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: "Geçersiz token" });
  }
}

module.exports = authMiddleware;

