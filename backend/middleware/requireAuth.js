import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ message: 'Please sign in to continue.' });
  if (!process.env.JWT_SECRET) return res.status(503).json({ message: 'Authentication is temporarily unavailable.' });
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!payload || typeof payload !== 'object' || typeof payload.id !== 'string') throw new Error('Invalid subject');
    req.user = { id: payload.id };
    next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }
}
