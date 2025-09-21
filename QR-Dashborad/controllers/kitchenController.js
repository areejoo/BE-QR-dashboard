const Kitchen = require('../models/kitchen');

// إنشاء مطبخ جديد
exports.createKitchen = async (req, res) => {
  try {
    const { name, description, rating, status } = req.body;

    const kitchen = await Kitchen.create({
      name,
      description,
      rating,
      status,
      created_by:req.user.id
    });

    res.status(201).json({ message: 'Kitchen created successfully', kitchen });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// جلب جميع المطابخ
exports.getAllKitchens = async (req, res) => {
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
    const kitchens = await Kitchen.find(filter)
      .populate('created_by', 'name email')
      .populate('updated_by', 'name email')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Kitchen.countDocuments(filter);

    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      results: kitchens
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getKitchenById = async (req, res) => {
  try {
    const kitchen = await Kitchen.findById(req.params.id).populate('created_by', 'name email')
     .populate('updated_by', 'name email');
 

    if (!kitchen) return res.status(404).json({ message: 'Kitchen not found' });

    res.status(200).json(kitchen);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// تعديل مطبخ
exports.updateKitchen = async (req, res) => {
  try {
     const { id } = req.params;
    const data = req.body;

    if (req.user && req.user.id) {
      data.updated_by = req.user.id;
    }

    const kitchen = await Kitchen.findByIdAndUpdate(id, data, { new: true });
    if (!kitchen) return res.status(404).json({ message: 'Kitchen not found' });

    res.status(200).json({ message: 'Kitchen updated', kitchen });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// حذف مطبخ
exports.deleteKitchen = async (req, res) => {
  try {
    const kitchen = await Kitchen.findByIdAndDelete(req.params.id);
    if (!kitchen) return res.status(404).json({ message: 'Kitchen not found' });

    res.status(200).json({ message: 'Kitchen deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
//تغيير الحالة
exports.updatekitchenStatus = async (req, res) => {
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
       
        const kitchen = await Kitchen.findByIdAndUpdate(
            req.params.id,
            { status: newStatus, updated_by: req.user.id },
            { new: true }
        );

        if (!kitchen) return res.status(404).json({ message: 'kitchen not found' });

        res.status(200).json({ message: `kitchen status updated to ${newStatus}`, kitchen });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};