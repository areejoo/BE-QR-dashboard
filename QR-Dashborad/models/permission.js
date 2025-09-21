const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema({
  name: { type: String, required: true },       // اسم الصلاحية (مثلاً: create_restaurant)
  description: { type: String }                 // وصف مختصر للصلاحية
}, { timestamps: true });

module.exports = mongoose.model('Permission', permissionSchema);
