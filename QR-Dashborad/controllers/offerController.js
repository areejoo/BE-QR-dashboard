const Offer = require('../models/offer');

// إنشاء عرض جديد
exports.createOffer = async (req, res) => {
  try {
    const offer = new Offer(req.body);
    offer.created_by = req.user.id;
    
    await offer.save();
    res.status(201).json({ message: 'Offer created successfully', data: offer });
  } catch (err) {
    console.error('createOffer error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// جلب كل العروض
exports.getAllOffers = async (req, res) => {
  try {
      const {
      search,
      status,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

   // فلتر الملكية من الـ middleware
    const ownershipFilter = req.restaurantFilter || {};

    // بناء الفلتر الديناميكي
    let filter = { ...ownershipFilter };
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (status) filter.status = status;

    // إعداد الفرز
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // الترقيم
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const offers = await Offer.find()
      .populate('restaurant_id', 'name')
      .populate('product_ids', 'name price')
      .populate('created_by', 'name email')
      .populate('updated_by', 'name email')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Offer.countDocuments(filter);

    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      results: offers
    });
  } catch (err) {
    console.error('getAllOffers error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// جلب عرض واحد
exports.getOfferById = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id)
      .populate('restaurant_id', 'name')
      .populate('product_ids', 'name price')
      .populate('created_by', 'name email')
      .populate('updated_by', 'name email')

    if (!offer) return res.status(404).json({ message: 'Offer not found' });

    res.status(200).json({ data: offer });
  } catch (err) {
    console.error('getOfferById error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// تحديث عرض
exports.updateOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!offer) return res.status(404).json({ message: 'Offer not found' });

    offer.updated_by = req.user.id;
    await offer.save();

    res.status(200).json({ message: 'Offer updated successfully', data: offer });
  } catch (err) {
    console.error('updateOffer error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// حذف عرض
exports.deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndDelete(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });

    res.status(200).json({ message: 'Offer deleted successfully' });
  } catch (err) {
    console.error('deleteOffer error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 🔥 تغيير حالة العرض فقط
exports.updateOfferStatus = async (req, res) => {
  try {
    const status = req.body.status;
    if (!['active', 'inactive', 'expired'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });

    offer.status = status;
    offer.updated_by = req.user.id;
    await offer.save();

    res.status(200).json({ message: 'Offer status updated successfully', data: offer });
  } catch (err) {
    console.error('updateOfferStatus error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
