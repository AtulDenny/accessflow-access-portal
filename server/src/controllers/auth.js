const { z } = require('zod'); const bcrypt = require('bcryptjs'); const jwt = require('jsonwebtoken');
const User = require('../models/User'); const ApiError = require('../utils/ApiError');
const registerSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().email(), password: z.string().min(8).max(100) });
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8).max(100) });
function tokenFor(user) { return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }); }
function view(user) { return { id: user.id, name: user.name, email: user.email, role: user.role }; }
exports.register = async (req, res) => { const data = registerSchema.parse(req.body); const user = await User.create({ ...data, password: await bcrypt.hash(data.password, 12), role: 'employee' }); res.status(201).json({ user: view(user), token: tokenFor(user) }); };
exports.login = async (req, res) => { const data = loginSchema.parse(req.body); const user = await User.findOne({ email: data.email.toLowerCase() }).select('+password'); if (!user || !(await bcrypt.compare(data.password, user.password))) throw new ApiError(401, 'Invalid email or password'); res.json({ user: view(user), token: tokenFor(user) }); };
exports.me = (req, res) => res.json({ user: view(req.user) });
