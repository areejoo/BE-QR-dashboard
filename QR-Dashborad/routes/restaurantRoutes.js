// routes/restaurantRoutes.js
const express = require('express');
const Restaurant = require('../models/restaurant');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const checkAccess = require('../middlewares/checkRestaurantAccess');


const allowedRoles = ['Admin'];

// إنشاء مطعم
router.post('/', authMiddleware, roleMiddleware(allowedRoles), checkAccess(Restaurant),restaurantController.createRestaurant);

// جلب جميع المطاعم
router.get('/', authMiddleware, roleMiddleware(['Admin']), checkAccess(Restaurant),restaurantController.getAllRestaurants);

// جلب مطعم واحد
router.get('/:id', authMiddleware,roleMiddleware(['Admin']), checkAccess(Restaurant),restaurantController.getRestaurantById);

// تحديث مطعم
router.put('/:id', authMiddleware, roleMiddleware(allowedRoles), checkAccess(Restaurant),restaurantController.updateRestaurant);

// حذف مطعم
router.delete('/:id', authMiddleware, roleMiddleware(allowedRoles), checkAccess(Restaurant),restaurantController.deleteRestaurant);

router.put('/:id/status', authMiddleware, roleMiddleware(allowedRoles),checkAccess(Restaurant), restaurantController.updateRestaurantStatus);

router.put('/:id/verfied', authMiddleware, roleMiddleware(allowedRoles),checkAccess(Restaurant), restaurantController.updateRestaurantVerfied);

module.exports = router;
