const Category = require('../models/category');

// إنشاء تصنيف جديد
exports.createCategory = async (req, res) => {
  try {
    const { name, description, rating, status } = req.body;

    const category = new Category({
      name,
      description,
      rating,
      status,
      created_by: req.user.id   // المستخدم الحالي
    });

    await category.save();
    res.status(201).json({ message: 'Category created successfully', data: category });
  } catch (err) {
    console.error('createCategory error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
exports.getAllCategories = async (req, res) => {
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
    const categories = await Category.find(filter)
      .populate('created_by', 'name email')
      .populate('updated_by', 'name email')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Category.countDocuments(filter);

    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      results: categories
    });
  } catch (err) {
    console.error('getAllCategories error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
// جلب تصنيف حسب المعرف
exports.getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id).populate('created_by', 'name email')
     .populate('updated_by', 'name email');
    if (!category) return res.status(404).json({ message: 'Category not found' });

    res.status(200).json({ data: category });
  } catch (err) {
    console.error('getCategoryById error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// تحديث تصنيف
exports.updateCategory = async (req, res) => {
  try {
    const { name, description, rating, status } = req.body;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        rating,
        status,
        updated_by: req.user.id
      },
        { new: true, runValidators: true }
    );

    if (!category) return res.status(404).json({ message: 'Category not found' });

    res.status(200).json({ message: 'Category updated successfully', data: category });
  } catch (err) {
    console.error('updateCategory error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// حذف تصنيف
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });

    res.status(200).json({ message: 'Category deleted successfully' });
  } catch (err) {
    console.error('deleteCategory error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
//تغيير حالة التصنيف 
exports.updateCategoryStatus = async (req, res) => {
  try {
    const isActive  = req.body.status;
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'status must be a boolean' });
    }

    const newStatus = isActive ? 'active' : 'inactive';

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { status: newStatus, updated_by: req.user.id },
      { new: true }
    );

    if (!category) return res.status(404).json({ message: 'Category not found' });

    res.status(200).json({ message: `Category status updated to ${newStatus}`, category });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};