const mongoose = require('mongoose');

const kitchenSchema = new mongoose.Schema({
  name: { type: String, required: true }, // اسم المطبخ
  description: { type: String },          // وصف المطبخ
  rating: { type: Number, default: 0 },   // تقييم المطبخ
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },// حالة المطبخ
  restaurant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // معرف المستخدم الذي أنشأ المستند
  updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }  // معرف المستخدم الذي عدّل المستند آخر مرة

}, { timestamps: true });

module.exports = mongoose.model('Kitchen', kitchenSchema);
