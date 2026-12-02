const express = require('express');
const Product = require('../models/Product');
const Roll = require('../models/Roll');

const router = express.Router();

/**
 * Helper: aggregates available roll count and total remaining metres per product.
 */
async function getRollStatsByProduct() {
  const stats = await Roll.aggregate([
    { $match: { status: 'AVAILABLE', remainingLengthM: { $gt: 0 } } },
    {
      $group: {
        _id: '$product',
        availableRolls: { $sum: 1 },
        totalLengthM: { $sum: '$remainingLengthM' },
      },
    },
  ]);

  const map = new Map();
  for (const row of stats) {
    map.set(String(row._id), {
      availableRolls: row.availableRolls,
      totalLengthM: Number(row.totalLengthM.toFixed(2)),
    });
  }
  return map;
}

// GET /api/products - list products with live roll counts, search, category filter, and pagination
router.get('/', async (req, res) => {
  try {
    const { search = '', category = '', includeInactive = 'false', page = '1', limit = '50' } = req.query;

    const filter = {};
    if (includeInactive !== 'true') {
      filter.isActive = true;
    }
    if (category && category !== 'ALL') {
      filter.category = category;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { sku: regex }, { brand: regex }];
    }

    const total = await Product.countDocuments(filter);
    const rollStats = await getRollStatsByProduct();

    let query = Product.find(filter).sort({ name: 1 }).lean();
    if (limit !== 'all') {
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.max(1, Math.min(500, parseInt(limit, 10) || 50));
      query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
    }

    const products = await query;
    const enriched = products.map((p) => {
      const stat = rollStats.get(String(p._id)) || { availableRolls: 0, totalLengthM: 0 };
      const isLowStock =
        p.isActive && (stat.availableRolls < p.minStockRolls || stat.totalLengthM < p.minStockMetres);
      return {
        ...p,
        availableRolls: stat.availableRolls,
        totalLengthM: stat.totalLengthM,
        isLowStock,
      };
    });

    res.json({
      products: enriched,
      total,
      page: limit === 'all' ? 1 : Math.max(1, parseInt(page, 10) || 1),
      limit: limit === 'all' ? total : Math.max(1, parseInt(limit, 10) || 50),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load products', error: error.message });
  }
});

// GET /api/products/:id - single product with all individual rolls
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const rolls = await Roll.find({ product: product._id })
      .populate('vendor', 'name')
      .sort({ status: 1, remainingLengthM: -1 })
      .lean();

    const available = rolls.filter((r) => r.status === 'AVAILABLE' && r.remainingLengthM > 0);
    const totalLengthM = Number(
      available.reduce((sum, r) => sum + r.remainingLengthM, 0).toFixed(2)
    );

    res.json({
      product: {
        ...product,
        availableRolls: available.length,
        totalLengthM,
        isLowStock:
          product.isActive &&
          (available.length < product.minStockRolls || totalLengthM < product.minStockMetres),
      },
      rolls,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load product details', error: error.message });
  }
});

// POST /api/products - create a new tape product
router.post('/', async (req, res) => {
  try {
    const {
      name,
      sku,
      category,
      widthMm,
      thicknessMm,
      brand,
      standardRollLengthM,
      purchasePrice,
      sellingPrice,
      minStockRolls,
      minStockMetres,
    } = req.body;

    if (!name || !sku || !category || !brand) {
      return res.status(400).json({ message: 'Name, SKU, category, and brand are required.' });
    }

    const existing = await Product.findOne({ sku: sku.trim().toUpperCase() });
    if (existing) {
      return res.status(409).json({ message: `SKU "${sku.toUpperCase()}" already exists.` });
    }

    const product = await Product.create({
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      category,
      widthMm: Number(widthMm),
      thicknessMm: Number(thicknessMm),
      brand: brand.trim(),
      standardRollLengthM: Number(standardRollLengthM),
      purchasePrice: Number(purchasePrice),
      sellingPrice: Number(sellingPrice),
      minStockRolls: Number(minStockRolls ?? 3),
      minStockMetres: Number(minStockMetres ?? 100),
    });

    res.status(201).json({ product });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to create product' });
  }
});

// PUT /api/products/:id - update product details
router.put('/:id', async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.sku) {
      updates.sku = updates.sku.trim().toUpperCase();
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to update product' });
  }
});

// PATCH /api/products/:id/toggle-active - deactivate or reactivate a product
router.patch('/:id/toggle-active', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.isActive = !product.isActive;
    await product.save();

    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle product status', error: error.message });
  }
});

module.exports = router;
