module.exports = (Model, restaurantField = 'restaurant_id') => {
    return async (req, res, next) => {
        try {
            const isAdmin = req.user.role === 'Admin';
              if (isAdmin)
               return next();
            const userRestaurantId = req.user.restaurant_id?.toString();
          
            // 📌 الحالة 1: المورد له ID محدد
            if (req.params.id) {
                const resource = await Model.findById(req.params.id);
                if (!resource) {
                    return res.status(404).json({ message: 'Resource not found' });
                }

                // إذا كان الموديل هو Restaurant نفسه
                if (Model.modelName === 'Restaurant') {
                    const resourceId = resource._id?.toString();
                    if (isAdmin || (userRestaurantId && resourceId === userRestaurantId)) {
                        return next();
                    }
                    return res.status(403).json({ message: 'Access denied. You do not own this restaurant.' });
                }

                // المورد يحتوي على restaurant_id
                const resourceRestaurantId = resource[restaurantField]?.toString();
                if (isAdmin || (userRestaurantId && resourceRestaurantId === userRestaurantId)) {
                    return next();
                }

                return res.status(403).json({ message: 'Access denied. You do not own this resource.' });
            }

            // 📌 الحالة 2: جلب الكل بدون ID
            if (!isAdmin) {
                if (!userRestaurantId) {
                    return res.status(403).json({ message: 'Access denied. No restaurant assigned to your account.' });
                }

                // فلترة تلقائية في req.restaurantFilter
                req.restaurantFilter = Model.modelName === 'Restaurant'
                    ? { _id: userRestaurantId }
                    : { [restaurantField]: userRestaurantId };
            }

            next();
        } catch (error) {
            console.error('checkRestaurantAccess error:', error.message);
            res.status(500).json({ message: 'Server error', error: error.message });
        }
    };
};