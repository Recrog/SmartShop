const bcrypt = require('bcrypt');
const User = require('../db/models/user');
const { generateToken } = require('../utils/jwt');


async function register(req, res) {
try {
const { email, password } = req.body;
if (!email || !password) return res.status(400).json({ error: 'Email ve şifre gerekli' });


const existing = await User.findOne({ where: { email } });
if (existing) return res.status(400).json({ error: 'Email zaten kayıtlı' });


const passwordHash = await bcrypt.hash(password, 10);
const user = await User.create({ email, passwordHash });


const token = generateToken(user);
res.json({ token, user: { id: user.id, email: user.email } });
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Sunucu hatası' });
}
}


async function login(req, res) {
try {
const { email, password } = req.body;
if (!email || !password) return res.status(400).json({ error: 'Email ve şifre gerekli' });


const user = await User.findOne({ where: { email } });
if (!user) return res.status(401).json({ error: 'Geçersiz kimlik bilgileri' });


const valid = await bcrypt.compare(password, user.passwordHash);
if (!valid) return res.status(401).json({ error: 'Geçersiz kimlik bilgileri' });


const token = generateToken(user);
res.json({ token, user: { id: user.id, email: user.email } });
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Sunucu hatası' });
}
}


module.exports = { register, login };