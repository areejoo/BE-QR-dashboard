const mongoose = require('mongoose');
const Permission = require('../models/permission');
const Role = require('../models/role');

mongoose.connect('mongodb+srv://admin:admin@cluster0ter.shofr9n.mongodb.net/Test?retryWrites=true&w=majority', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log(' Connected to MongoDB');

  // حذف البيانات القديمة (اختياري)
  await Permission.deleteMany({});
  await Role.deleteMany({});

  // إنشاء الصلاحيات
//الشخص الذي لديه صلاحية القائمة لديه صلاحية على التصنيفات والمطالخ والمنتجات

  const permissions = await Permission.insertMany([
    { name: 'create_restaurant', description: 'إضافة مطعم' },
    { name: 'edit_restaurant', description: 'تعديل مطعم' },
    { name: 'create_menu', description: 'إضافة قائمة طعام' },
    { name: 'edit_menu', description: 'تعديل قائمة طعام' },
    { name: 'delete_menu', description: 'حذف قائمة طعام' },
    { name: 'view_reports', description: 'عرض التقارير' },
    { name: 'manage_users', description: 'إدارة المستخدمين' },
    { name: 'create_qr', description: 'إنشاء رمز QR' },
    { name: 'edit_qr', description: 'تعديل رمز QR' },
    { name: 'delete_qr', description: 'حذف رمز QR' }

    
  ]);

  // استخراج الـ IDs حسب التوزيع
  const ownerPermissions = permissions.filter(p =>
    ['create_restaurant', 'edit_restaurant', 'create_menu', 'edit_menu', 'delete_menu', 'view_reports',
      'manage_users',
      'create_qr',
      'edit_qr',
      'delete_qr'].includes(p.name)
  ).map(p => p._id);

  const employeePermissions = permissions.filter(p =>
    ['create_menu', 'edit_menu', 'delete_menu'].includes(p.name)
  ).map(p => p._id);

  // إنشاء الأدوار
  await Role.create([
    {
      name: 'Admin',
      description: 'الادمن العام',
      permission_ids: ownerPermissions
    },
    {
      name: 'Owner',
      description: 'مالك النظام',
      permission_ids: ownerPermissions
    },
    {
      name: 'Employee',
      description: 'موظف عادي',
      permission_ids: employeePermissions
    }
  ]);

  console.log('✅ Roles and Permissions seeded successfully');
  mongoose.disconnect();
}).catch(err => {
  console.error(' Error seeding data:', err);
});