const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  name: { type: String, required: true },       // اسم الدور (مثلاً: owner, manager)
  description: { type: String },                // وصف مختصر للدور
  permission_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Permission' }] // قائمة الصلاحيات المرتبطة بالدور
}, { timestamps: true });

module.exports = mongoose.model('Role', roleSchema);
