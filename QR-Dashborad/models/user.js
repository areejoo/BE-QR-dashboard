const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  mobile: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
  is_active: { type: Boolean, default: true },
  isSuperAdmin: { type: Boolean, default: false },
restaurant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});


// ✅ تشفير كلمة المرور قبل الحفظ
userSchema.pre('save', async function (next) {
  console.log("test save")
  if (!this.isModified('password')) return next(); // لا تعيد التشفير إذا لم تتغير

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});


module.exports = mongoose.model('User', userSchema);
