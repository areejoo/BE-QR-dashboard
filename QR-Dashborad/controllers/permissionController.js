const Permission = require('../models/permission');

// إنشاء صلاحية جديدة
exports.createPermission = async (req, res) => {
  try {
    const { name, description } = req.body;

    const permission = new Permission({ name, description });
    await permission.save();

    res.status(201).json({ success: true, data: permission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// جلب جميع الصلاحيات
exports.getPermissions = async (req, res) => {
  try {
    const {
      search,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // بناء الفلتر الديناميكي
    let filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };

    // إعداد الفرز
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // الترقيم
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // الاستعلام
    const permissions = await Permission.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Permission.countDocuments(filter);

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      results: permissions
    });
  } catch (error) {
    console.error('getPermissions error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// جلب صلاحية واحدة بالـ ID
exports.getPermissionById = async (req, res) => {
  try {
    const permission = await Permission.findById(req.params.id);
    if (!permission) {
      return res.status(404).json({ success: false, message: 'Permission not found' });
    }
    res.status(200).json({ success: true, data: permission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// تحديث صلاحية
exports.updatePermission = async (req, res) => {
  try {
    const { name, description } = req.body;
    const permission = await Permission.findByIdAndUpdate(
      req.params.id,
      { name, description },
      { new: true, runValidators: true }
    );

    if (!permission) {
      return res.status(404).json({ success: false, message: 'Permission not found' });
    }

    res.status(200).json({ success: true, data: permission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// حذف صلاحية
exports.deletePermission = async (req, res) => {
  try {
    const permission = await Permission.findByIdAndDelete(req.params.id);
    if (!permission) {
      return res.status(404).json({ success: false, message: 'Permission not found' });
    }
    res.status(200).json({ success: true, message: 'Permission deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};