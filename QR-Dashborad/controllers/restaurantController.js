const Restaurant=require('../models/restaurant');

// إنشاء دور جديد

// إنشاء مطعم جديد
exports.createRestaurant = async (req, res) => {
  try {
    const data = req.body;

    if (req.user && req.user.id) {
      data.created_by = req.user.id;
    }

    const restaurant = new Restaurant(data);
    await restaurant.save();

    res.status(201).json({ message: 'Restaurant created successfully', data: restaurant });
  } catch (err) {
    console.error('createRestaurant error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// جلب جميع المطاعم
exports.getAllRestaurants = async (req, res) => {
  try {
    const {
      search,
      status,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

   // فلتر الملكية من الـ middleware
    const ownershipFilter = req.restaurantFilter || {};

    // بناء الفلتر الديناميكي
    let filter = { ...ownershipFilter };
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (status) filter.status = status;

    // إعداد الفرز
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // الترقيم
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // الاستعلام مع populate
    const restaurants = await Restaurant.find(filter)
      .populate('category_ids', 'name status')
      .populate('kitchen_ids', 'name status')
      .populate('created_by', 'name email')
      .populate('updated_by', 'name email')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Restaurant.countDocuments(filter);

    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      results: restaurants
    });
  } catch (err) {
    console.error('getAllRestaurants error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
// جلب مطعم واحد
exports.getRestaurantById = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurant = await Restaurant.findById(id)
      .populate('category_ids',"name status")
      .populate('kitchen_ids',"name status")
      .populate('created_by', 'name email')
      .populate('updated_by', 'name email');

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    res.status(200).json({ data: restaurant });
  } catch (err) {
    console.error('getRestaurantById error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// تحديث مطعم
exports.updateRestaurant = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    if (req.user && req.user.id) {
      data.updated_by = req.user.id;
    }

    const restaurant = await Restaurant.findByIdAndUpdate(id, data, { new: true, runValidators: true });

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    res.status(200).json({ message: 'Restaurant updated successfully', data: restaurant });
  } catch (err) {
    console.error('updateRestaurant error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// حذف مطعم
exports.deleteRestaurant = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurant = await Restaurant.findByIdAndDelete(id);

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    res.status(200).json({ message: 'Restaurant deleted successfully' });
  } catch (err) {
    console.error('deleteRestaurant error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
//توثيق المطعم

exports.updateRestaurantVerfied = async (req, res) => {
    try {
        const  isverfied  = req.body.verfied;

        if (typeof isverfied !== 'boolean') {
            return res.status(400).json({ message: 'verfied must be a boolean (true or false)' });
        }

        const restaurant = await Restaurant.findByIdAndUpdate(
            req.params.id,
            { is_verified: isverfied, updated_by: req.user.id },
            { new: true }
        );

        if (!restaurant) return res.status(404).json({ message: 'restaurant not found' });

        res.status(200).json({ message: `restaurant verfied updated to ${isverfied}`, restaurant });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
//تحديث الحالة
exports.updateRestaurantStatus = async (req, res) => {
    try {
        const  isActive  = req.body.status;

        if (typeof isActive !== 'boolean') {
            return res.status(400).json({ message: 'status must be a boolean (true or false)' });
        }

        let newStatus;

        if (isActive === true) {
            newStatus = 'active';
        } else {
            newStatus = 'inactive';
        }

        const restaurant = await Restaurant.findByIdAndUpdate(
            req.params.id,
            { restaurant_status: newStatus, updated_by: req.user.id },
            { new: true }
        );

        if (!restaurant) return res.status(404).json({ message: 'restaurant not found' });

        res.status(200).json({ message: `restaurant status updated to ${newStatus}`, restaurant });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};