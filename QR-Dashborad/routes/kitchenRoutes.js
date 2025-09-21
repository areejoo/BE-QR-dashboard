const express = require('express');
const Kitchen = require('../models/kitchen');
const router = express.Router();
const kitchenController = require('../controllers/kitchenController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const checkAccess = require('../middlewares/checkRestaurantAccess');

const allowedRoles = ['Admin', 'Owner']; // فقط هؤلاء يمكنهم إنشاء مطبخ

// 📌 إنشاء مطبخ - محمي بالتوكن والدور
router.post('/', authMiddleware, roleMiddleware(allowedRoles),checkAccess(Kitchen), kitchenController.createKitchen);

// 📌جلب جميع المطابخ
router.get('/',authMiddleware, kitchenController.getAllKitchens);

// 📌 جلب مطبخ واحد
router.get('/:id',authMiddleware, kitchenController.getKitchenById);

// 📌 تعديل مطبخ - محمي
router.put('/:id', authMiddleware,authMiddleware, roleMiddleware(allowedRoles),checkAccess(Kitchen), roleMiddleware(allowedRoles), kitchenController.updateKitchen);

// 📌 حذف مطبخ - محمي
router.delete('/:id', authMiddleware, roleMiddleware(allowedRoles), kitchenController.deleteKitchen);

router.put('/:id/status', authMiddleware, roleMiddleware(allowedRoles),checkAccess(Kitchen), kitchenController.updatekitchenStatus);

module.exports = router;