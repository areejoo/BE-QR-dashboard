const express = require('express');
const product = require('../models/product');
const router = express.Router();
const productController = require('../controllers/productController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const checkAccess = require('../middlewares/checkRestaurantAccess');


const allowedRoles = ['Admin', 'Owner','Employee'];

// إنشاء منتج
router.post('/', authMiddleware, roleMiddleware(allowedRoles), checkAccess(product),productController.createProduct);

// جلب جميع المنتجات
router.get('/', authMiddleware, productController.getAllProducts);

// جلب منتج واحد
router.get('/:id',authMiddleware,  productController.getProductById);

// تعديل منتج
router.put('/:id', authMiddleware, roleMiddleware(allowedRoles), checkAccess(product),productController.updateProduct);

// حذف منتج
router.delete('/:id', authMiddleware, roleMiddleware(allowedRoles), checkAccess(product),productController.deleteProduct);
//تغير الحالة وذلك بارسال t|f

router.put('/:id/status', authMiddleware,roleMiddleware(allowedRoles), checkAccess(product), productController.updateProductStatus);

module.exports = router;