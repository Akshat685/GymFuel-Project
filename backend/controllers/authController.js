import User from '../models/userModel.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { databaseReady } from '../config/db.js';

export const registerUser = async (req, res) => {
  const { username, email, password } = req.body ?? {};
  if (typeof username !== 'string' || !username.trim() || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'Enter a name, a valid email, and a password of at least 8 characters (up to 72 UTF-8 bytes).' });
  }
  if (!(await databaseReady(req, res))) return;
  try {
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail }).collation({ locale: 'en', strength: 2 })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = new User({ username: username.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 10) });
    await user.save();
    res.status(201).json({ message: 'Account created successfully.' });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({ message: error.code === 11000 ? 'An account with this email already exists.' : 'Unable to create your account. Please try again.' });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) return res.status(400).json({ message: 'Email and password are required.' });
  if (!process.env.JWT_SECRET) return res.status(503).json({ message: 'Authentication is temporarily unavailable.' });
  if (!(await databaseReady(req, res))) return;
  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).collation({ locale: 'en', strength: 2 });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '10h' });
    res.json({ token, user: { id: user._id, username: user.username, email: user.email } });
  } catch {
    res.status(500).json({ message: 'Unable to sign in. Please try again.' });
  }
};
