const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  restaurant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true }, // المطعم المرتبط
  categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }], // ✅ أكثر من تصنيف
  kitchens: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Kitchen' }],   // ✅ أكثر من مطبخ
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  ingredients: [
    {
      name: { type: String, required: true },
      calories: { type: Number, default: 0 }
    }
  ],

  contains_allergens: { type: Boolean, default: false },
  images: [{ type: String }],
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },

  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }

}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);