const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true }, // اسم التصنيف
  description: { type: String },          // وصف مختصر للتصنيف
  rating: { type: Number, default: 0 },   // تقييم التصنيف (اختياري)
  status: { type: String, enum: ['active', 'inactive'], default: 'active' }, // حالة التصنيف
  restaurant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // معرف المستخدم الذي أنشأ المستند
updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }  // معرف المستخدم الذي عدّل المستند آخر مرة

}, { timestamps: true }); // يحفظ createdAt و updatedAt تلقائيًا

module.exports = mongoose.model('Category', categorySchema);
