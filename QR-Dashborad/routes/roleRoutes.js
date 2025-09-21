const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const roleMiddleware = require('../middlewares/roleMiddleware');
const authMiddleware = require('../middlewares/authMiddleware');
const allowedRoles = ['Admin'];
// إنشاء دور جديد
router.post('/',  authMiddleware, roleMiddleware(allowedRoles),roleController.createRole);

// جلب جميع الأدوار
router.get('/',authMiddleware, roleMiddleware(allowedRoles), roleController.getRoles);

// جلب دور واحد
router.get('/:id', authMiddleware, roleMiddleware(allowedRoles),roleController.getRoleById);

// تحديث دور
router.put('/:id', authMiddleware, roleMiddleware(allowedRoles),roleController.updateRole);

// حذف دور
router.delete('/:id', authMiddleware, roleMiddleware(allowedRoles),roleController.deleteRole);

module.exports = router;