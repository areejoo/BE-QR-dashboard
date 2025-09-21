const mongoose = require('mongoose');
const Category = require('./category');
const Kitchen = require('./kitchen');

const restaurantSchema = new mongoose.Schema({
  restaurant_name: { type: String, required: true }, // اسم المطعم
  legal_name: { type: String },                     // الاسم القانوني
  category_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }], // قائمة التصنيفات المرتبطة
  kitchen_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Kitchen' }],  // قائمة المطابخ المرتبطة
  logo: { type: String },                           // رابط شعار المطعم
  cover_image: { type: String },                    // رابط صورة الغلاف
  short_description: { type: String },             // وصف مختصر
  description: { type: String },                   // وصف تفصيلي
  website: { type: String },                        // رابط الموقع الإلكتروني
  address: { type: String },                        // عنوان المطعم
  google_map_location: {                            // إحداثيات Google Map
    lat: { type: Number },                          // خط العرض
    lng: { type: Number }                           // خط الطول
  },
  phone: { type: String },                          // رقم الهاتف
  email: { type: String },                          // البريد الإلكتروني
 social_links: {                                   // روابط منصات التواصل الاجتماعي ديناميكية
    type: Map,
    of: String
  },
field:{type:String},                            // نوع نشاط المطعم

  opening_hours: {                                  // ساعات العمل
    start: { type: String },                        // بداية الدوام
    end: { type: String }                           // نهاية الدوام
  },
  working_days: [{ type: String }],                // أيام العمل
  delivery_option: { type: Boolean, default: false }, // يوفر خدمة التوصيل؟
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // صاحب المطعم
  user_role: { type: String },                     // دور المستخدم (مالك/مدير)
  is_verified: { type: Boolean, default: false }, // هل المطعم موثق؟
  restaurant_status: { type: String, enum: ['active','inactive'], default: 'active' }, // حالة المطعم
  has_sensitive_products: { type: Boolean, default: false }, // يحتوي على منتجات حساسة؟
  is_taxable: { type: Boolean, default: true },   // خاضع للضريبة؟
  default_menu_language: { type: String, default: 'ar' }, // اللغة الافتراضية للقائمة
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // معرف المستخدم الذي أنشأ المستند
updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }  // معرف المستخدم الذي عدّل المستند آخر مرة

}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);
