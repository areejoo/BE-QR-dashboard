const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  name: { type: String, required: true }, // اسم العرض
  restaurant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true }, // المطعم صاحب العرض
  price: { type: Number, required: true }, // السعر
  product_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }], // المنتجات المشمولة في العرض
  description: { type: String }, // وصف العرض
  features: [{ type: String }], // ميزات إضافية (مثلاً: "توصيل مجاني", "خصم 20%")
  duration: { 
    start: { type: Date, required: true }, // بداية العرض
    end: { type: Date, required: true }    // نهاية العرض
  },
  status: { type: String, enum: ['active', 'inactive', 'expired'], default: 'active' }, // حالة العرض
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // من أنشأ العرض
  updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }  // آخر من عدّل العرض
}, { timestamps: true });

module.exports = mongoose.model('Offer', offerSchema);