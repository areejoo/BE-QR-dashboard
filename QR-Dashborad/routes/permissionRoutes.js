const express = require('express');
const router = express.Router();
const permissionController = require('../controllers/permissionController');
const roleMiddleware = require('../middlewares/roleMiddleware');
const authMiddleware = require('../middlewares/authMiddleware');
// إنشاء صلاحية جديدة
router.post('/',authMiddleware, roleMiddleware(['Admin']), permissionController.createPermission);

// جلب جميع الصلاحيات
router.get('/', authMiddleware, roleMiddleware(['Admin']),permissionController.getPermissions);

// جلب صلاحية واحدة
router.get('/:id',authMiddleware, roleMiddleware(['Admin']), permissionController.getPermissionById);

// تحديث صلاحية
router.put('/:id', authMiddleware, roleMiddleware(['Admin']),permissionController.updatePermission);

// حذف صلاحية
router.delete('/:id',authMiddleware, roleMiddleware(['Admin']), permissionController.deletePermission);

module.exports = router;