const Role = require('../models/role');
const Permission = require('../models/permission');

// إنشاء دور جديد
exports.createRole = async (req, res) => {
  try {
    const { name, description, permission_ids } = req.body;

    // التحقق من أن جميع الـ permissions موجودة
    if (permission_ids && permission_ids.length > 0) {
      const permissionsExist = await Permission.find({ _id: { $in: permission_ids } });
      if (permissionsExist.length !== permission_ids.length) {
        return res.status(400).json({ success: false, message: 'One or more permissions not found' });
      }
    }

    const role = new Role({ name, description, permission_ids });
    await role.save();

    res.status(201).json({ success: true, data: role });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// جلب جميع الأدوار
exports.getRoles = async (req, res) => {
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

    // الاستعلام مع populate
    const roles = await Role.find(filter)
      .populate('permission_ids', 'name code')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Role.countDocuments(filter);

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      results: roles
    });
  } catch (error) {
    console.error('getRoles error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// جلب دور واحد بالـ ID
exports.getRoleById = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id).populate('permission_ids');
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }
    res.status(200).json({ success: true, data: role });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// تحديث دور
exports.updateRole = async (req, res) => {
  try {
    const { name, description, permission_ids } = req.body;

    if (permission_ids && permission_ids.length > 0) {
      const permissionsExist = await Permission.find({ _id: { $in: permission_ids } });
      if (permissionsExist.length !== permission_ids.length) {
        return res.status(400).json({ success: false, message: 'One or more permissions not found' });
      }
    }

    const role = await Role.findByIdAndUpdate(
      req.params.id,
      { name, description, permission_ids },
      { new: true, runValidators: true }
    ).populate('permission_ids');

    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    res.status(200).json({ success: true, data: role });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// حذف دور
exports.deleteRole = async (req, res) => {
  try {
    const role = await Role.findByIdAndDelete(req.params.id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }
    res.status(200).json({ success: true, message: 'Role deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};