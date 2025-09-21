const express = require('express');
const Offer = require('../models/offer');
const router = express.Router();
const offerController = require('../controllers/offerController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const checkAccess = require('../middlewares/checkRestaurantAccess');
const allowedRoles = ['Admin', 'Owner'];

// إنشاء عرض جديد (Admin / Owner)
router.post('/', authMiddleware, roleMiddleware(allowedRoles),checkAccess(Offer), offerController.createOffer);

// جلب كل العروض
router.get('/', offerController.getAllOffers);

// جلب عرض محدد بالمعرف
router.get('/:id', offerController.getOfferById);

// تحديث عرض
router.put('/:id', authMiddleware, roleMiddleware(allowedRoles),checkAccess(Offer), offerController.updateOffer);

// حذف عرض
router.delete('/:id', authMiddleware, roleMiddleware(allowedRoles),checkAccess(Offer), offerController.deleteOffer);

//  تغيير حالة العرض (API منفصلة)
router.put('/:id/status', authMiddleware, roleMiddleware(allowedRoles),checkAccess(Offer), offerController.updateOfferStatus);

module.exports = router;