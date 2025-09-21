const mongoose = require('mongoose');
const User = require('../models/user');
const Role = require('../models/role');
const Permission = require('../models/permission');

mongoose.connect('mongodb+srv://admin:admin@cluster0ter.shofr9n.mongodb.net/Test?retryWrites=true&w=majority', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('✅ Connected to MongoDB');

  // حذف المستخدمين السابقين (اختياري)
  await User.deleteMany({});

  // البحث عن الدور الخاص بالـ Admin
const allPermissions = await Permission.find();
const allPermissionIds = allPermissions.map(p => p._id);

const systemAdminRole = await Role.findOneAndUpdate(
  { name: 'Admin' },
  {
    permission_ids: allPermissionIds
  },
  { upsert: true, new: true }
);
  // إنشاء المستخدم
  const adminUser = await User({
    name: 'admin',
    email: 'areej.fayyad96@gmail.com',
    password: '1q2w3E*1', // تأكدي من التشفير لاحقًا
    mobile:'0943825498',
    isActive:true,
    role_id: systemAdminRole._id,
    restaurant_id: null,
    isSuperAdmin: true
  });
  await adminUser.save();

  console.log('✅ Admin user created:', adminUser.email);
  await mongoose.disconnect();
}).catch(err => {
  console.error('❌ Error seeding admin user:', err);
});