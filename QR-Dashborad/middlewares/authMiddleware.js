// middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';
// التحقق من حالة النشاط
//التأكد من انه مسجل دخول
module.exports = async (req, res, next) => {
  try {
    // نجرب نقرأ الهيدر من عدة أماكن شائعة
    const authHeader = req.header('Authorization') || req.header('authorization') || req.header('x-auth-token');
    if (!authHeader) return res.status(401).json({ message: 'Access denied. No token provided.' });

    // نزيل "Bearer " إذا موجود
    let token = authHeader;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    // نتوقّع أن الـ token يحمل شيء مثل: { id, role }
    req.user = decoded;
    // جلب المستخدم من قاعدة البيانات
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User not found. Access denied.' });
    }

    // التحقق من حالة النشاط
    if (!user.is_active) {
      return res.status(403).json({ message: 'Your account is inactive. Please contact the administration.' });
    }

    next();
  } catch (err) {
    console.error('authMiddleware error:', err.message);
    return res.status(401).json({ message: 'Invalid token', error: err.message });
  }
};
