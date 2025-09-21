const User = require('../models/user');
const Role = require('../models/role');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
require('dotenv').config();

const jwtSecret = process.env.JWT_SECRET;
const refreshSecret = process.env.JWT_REFRESH_SECRET;

function generateAccessToken(user) {
  return jwt.sign(
    {
      id: user._id,
      role: user.role_id.name // نخزن اسم الدور عشان الـ roleMiddleware يشتغل
    },
    jwtSecret,
    { expiresIn: '360000m' }
  );
}

// دالة لإنشاء Refresh Token
function generateRefreshToken(user) {
  return jwt.sign(
    {
      id: user._id,
      role: user.role_id.name
    },
    refreshSecret,
    { expiresIn: '7d' }
  );
}
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ message: 'Refresh token required' });

    // التحقق من صلاحية refreshToken
    jwt.verify(refreshToken, JWT_REFRESH_SECRET, async (err, decoded) => {
      if (err) return res.status(403).json({ message: 'Invalid or expired refresh token' });

      // جلب المستخدم من قاعدة البيانات
      const user = await User.findById(decoded.id).populate('role_id');
      if (!user) return res.status(404).json({ message: 'User not found' });

      // إنشاء accessToken جديد
      const newAccessToken = generateAccessToken(user);

      res.status(200).json({
        accessToken: newAccessToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role_id.name,
          restaurant_id: user.restaurant_id
        }
      });
    });
  } catch (err) {
    console.error('refreshToken error:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // البحث عن المستخدم وتعبئة الدور
    const user = await User.findOne({ email }).populate('role_id');
    if (!user) return res.status(404).json({ message: 'User not found' });

    // التحقق من كلمة المرور
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    // إنشاء التوكينات
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.status(200).json({
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role_id.name,
        restaurant_id: user.restaurant_id
      }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.registerUser = async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;
    // تحقق من وجود الدور
    const roleOwner = await Role.findOne({ name: 'Owner' });
    if (!roleOwner) {
      return res.status(400).json({ message: 'Invalid owner role ' });
    }

    // إنشاء المستخدم
    const user = new User({ name, email, mobile, password, role_id: roleOwner._id });
    await user.save();

    res.status(201).json({ message: 'owner created successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Error creating owner', error: error.message });
  }
};
//   إنشاء مستخدم جديد
exports.createUser = async (req, res) => {
  try {
    const { name, email, mobile, password, role_id } = req.body;

    // تحقق من وجود الدور
    const role = await Role.findById(role_id);
    if (!role) {
      return res.status(400).json({ message: 'Invalid role ID' });
    }

    // إنشاء المستخدم
    const user = new User({ name, email, mobile, password, role_id });
    await user.save();

    res.status(201).json({ message: 'User created successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
};

//   جلب جميع المستخدمين
exports.getAllUsers = async (req, res) => {
  try {
    const {
      search,
      status,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // بناء الفلتر الديناميكي
    let filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (status) filter.status = status;

    // إعداد الفرز
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // الترقيم
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // الاستعلام مع populate
    const users = await User.find(filter)
      .populate('role_id', 'name permissions')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      results: users
    });
  } catch (error) {
    console.error('getAllUsers error:', error);
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

//   جلب مستخدم واحد بالـ ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('role_id');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
};

//   تحديث بيانات مستخدم
exports.updateUser = async (req, res) => {
  try {
    const { name, email, role_id, is_active } = req.body;

    // تحديث بيانات المستخدم
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role_id, is_active, updated_at: Date.now() },
      { new: true }
    ).populate('role_id');

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.status(200).json({ message: 'User updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
};

//   حذف مستخدم
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};
//تغيير الحالة
exports.updateUserActiveStatus = async (req, res) => {
  try {
    const isActive = req.body.status;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'status must be a boolean' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { is_active: isActive, updated_by: req.user.id },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.status(200).json({ message: `User status updated to ${isActive}`, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//جعل ليوزر ادمن للنظام ككل وهذا فقط من صلاحية الادمن
//super admin

exports.updateUserSuperAdminStatus = async (req, res) => {
  try {
    const { admin } = req.body;

    // تحقق من نوع القيمة
    if (typeof admin !== 'boolean') {
      return res.status(400).json({
        message: 'admin must be a boolean (true or false)'
      });
    }

    let updateData = {
      isSuperAdmin: admin,
      updated_by: req.user.id
    };

    if (admin === true) {
      // جلب الدور Admin
      const adminRole = await Role.findOne({ name: 'Admin' });
      if (!adminRole) {
        return res.status(404).json({ message: 'Role Admin not found' });
      }
      updateData.role_id = adminRole._id;
    } else {
      // إزالة الدور
      updateData.role_id = null;
    }

    // تحديث المستخدم
    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true });

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.status(200).json({
      message: `User isSuperAdmin set to ${admin}` + (admin ? ' and assigned role Admin' : ' and role removed'),
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};