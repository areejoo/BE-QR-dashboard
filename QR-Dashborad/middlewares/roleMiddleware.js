// middlewares/roleMiddleware.js
module.exports = function (allowedRoles = []) {
  // نحول الأدوار إلى lower-case للمقارنة بدون حساسية حالة الأحرف
  const allowed = allowedRoles.map(r => String(r).toLowerCase());

  return (req, res, next) => {
    try {
      if (!req.user) return res.status(401).json({ message: 'Unauthorized: no user in request' });

      // دور المستخدم من التوكن (تأكد عند إنشاء التوكن أن دور المستخدم موجود كـ user.role)
      const userRole = (req.user.role || req.user.role_name || '').toString().toLowerCase();
      if (!userRole) return res.status(403).json({ message: 'Role not found in token' });

      if (!allowed.includes(userRole)) {
        return res.status(403).json({ message: 'Access denied: insufficient permissions' });
      }

      next();
    } catch (err) {
      console.error('roleMiddleware error:', err.message);
      return res.status(500).json({ message: 'Error checking role', error: err.message });
    }
  };
};
