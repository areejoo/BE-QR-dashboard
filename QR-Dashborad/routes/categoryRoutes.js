const express = require('express');
const Category = require('../models/category');
const router = express.Router();
const categoryController = require('../controllers/categoryContoller');
const roleMiddleware = require('../middlewares/roleMiddleware');
const authMiddleware = require('../middlewares/authMiddleware');
const checkAccess = require('../middlewares/checkRestaurantAccess');

const allowedRoles = ['Admin','Owner'];
// 📌 فقط Admin و Owner يصلون
router.post('/', authMiddleware, roleMiddleware(allowedRoles),checkAccess(Category), categoryController.createCategory);
router.get('/', authMiddleware, roleMiddleware(allowedRoles),categoryController.getAllCategories);
router.get('/:id', authMiddleware,categoryController.getCategoryById);
router.put('/:id', authMiddleware, roleMiddleware(allowedRoles), checkAccess(Category),categoryController.updateCategory);
router.delete('/:id', authMiddleware, roleMiddleware(allowedRoles),checkAccess(Category), categoryController.deleteCategory);
router.put('/:id/status', authMiddleware, roleMiddleware(allowedRoles), checkAccess(Category),categoryController.updateCategoryStatus);

module.exports = router;
