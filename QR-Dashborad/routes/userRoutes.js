const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const roleMiddleware = require('../middlewares/roleMiddleware');
const authMiddleware = require('../middlewares/authMiddleware');
const allowedRoles = ['Admin', 'Owner'];

router.post('/login', userController.login);
// إنشاء مالك  جديد
router.post('/register', userController.registerUser);

router.post('/refresh-token', userController.refreshToken);
// إنشاء مستخدم جديد
router.post('/', authMiddleware, roleMiddleware(allowedRoles), userController.createUser);

// جلب جميع المستخدمين
router.get('/',  authMiddleware, roleMiddleware(allowedRoles),userController.getAllUsers);

// جلب مستخدم واحد
router.get('/:id',  authMiddleware,userController.getUserById);

// تحديث مستخدم
router.put('/:id', authMiddleware, roleMiddleware(allowedRoles), userController.updateUser);

// حذف مستخدم
router.delete('/:id', authMiddleware, roleMiddleware(allowedRoles), userController.deleteUser);
// ✅ تغيير حالة التفعيل
router.put('/:id/status', authMiddleware, roleMiddleware(allowedRoles), userController.updateUserActiveStatus);

// ✅ تغيير حالة المشرف الأعلى
router.put('/:id/admin', authMiddleware, roleMiddleware(allowedRoles), userController.updateUserSuperAdminStatus);
module.exports = router;
