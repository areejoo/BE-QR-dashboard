const Product = require('../models/product');

// إنشاء منتج جديد
exports.createProduct = async (req, res) => {
    try {

        const product = await Product.create({ ...req.body, created_by: req.user.id });
        res.status(201).json({ message: 'Product created successfully', product });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// جلب جميع المنتجات
exports.getAllProducts = async (req, res) => {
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

        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const products = await Product.find(filter)
            .populate('restaurant_id', 'name')
            .populate('categories', 'name status')
            .populate('kitchens', 'name status')
            .populate('created_by', 'name email')
            .populate('updated_by', 'name email')
            .sort(sortOptions)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Product.countDocuments(filter);

        res.status(200).json({
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            results: products
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// جلب منتج واحد
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('restaurant_id', 'name')
            .populate('categories', 'name status')
            .populate('kitchens', 'name status')
            .populate('created_by', 'name email')
            .populate('updated_by', 'name email');

        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.status(200).json(product);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// تعديل منتج
exports.updateProduct = async (req, res) => {
    try {
        const updateData = { ...req.body, updated_by: req.user.id };

        const product = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true });
        if (!product) return res.status(404).json({ message: 'Product not found' });

        res.status(200).json({ message: 'Product updated', product });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// حذف منتج
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        res.status(200).json({ message: 'Product deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateProductStatus = async (req, res) => {
    try {
        const isActive = req.body.status;

        if (typeof isActive !== 'boolean') {
            return res.status(400).json({ message: 'status must be a boolean (true or false)' });
        }

        let newStatus;

        if (isActive === true) {
            newStatus = 'active';
        } else {
            newStatus = 'inactive';
        }
        console.log(newStatus.toString());
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { status: newStatus, updated_by: req.user.id },
            { new: true }
        );

        if (!product) return res.status(404).json({ message: 'Product not found' });

        res.status(200).json({ message: `Product status updated to ${newStatus}`, product });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};