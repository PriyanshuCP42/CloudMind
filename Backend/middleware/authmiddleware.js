import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET || 'Secret key';

export const authMiddleWare = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Access denied. No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // Normalize all possible token structures
    const userId = decoded.userId || decoded.id || decoded.user?.id;
    req.user = { userId, email: decoded.email };
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid token' });
  }
};
