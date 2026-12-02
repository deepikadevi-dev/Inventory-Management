const express = require('express');
const Vendor = require('../models/Vendor');
const Transaction = require('../models/Transaction');

const router = express.Router();

// GET /api/vendors - list all vendors with purchase summary
router.get('/', async (req, res) => {
  try {
    const vendors = await Vendor.find().sort({ name: 1 }).lean();

    const purchaseStats = await Transaction.aggregate([
      { $match: { type: 'RECEIPT', vendor: { $ne: null } } },
      {
        $group: {
          _id: '$vendor',
          totalReceipts: { $sum: 1 },
          totalRollsSupplied: { $sum: '$quantityRolls' },
          totalMetresSupplied: { $sum: '$lengthM' },
          distinctProducts: { $addToSet: '$product' },
        },
      },
    ]);

    const statMap = new Map();
    for (const row of purchaseStats) {
      statMap.set(String(row._id), {
        totalReceipts: row.totalReceipts,
        totalRollsSupplied: row.totalRollsSupplied,
        totalMetresSupplied: Number(row.totalMetresSupplied.toFixed(2)),
        productCount: row.distinctProducts.length,
      });
    }

    const enriched = vendors.map((v) => ({
      ...v,
      ...(statMap.get(String(v._id)) || {
        totalReceipts: 0,
        totalRollsSupplied: 0,
        totalMetresSupplied: 0,
        productCount: 0,
      }),
    }));

    res.json({ vendors: enriched });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load vendors', error: error.message });
  }
});

// GET /api/vendors/:id/history - vendor-wise purchase history & products supplied
router.get('/:id/history', async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id).lean();
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const receipts = await Transaction.find({ vendor: vendor._id, type: 'RECEIPT' })
      .populate('product', 'name sku category widthMm')
      .sort({ createdAt: -1 })
      .lean();

    const productMap = new Map();
    for (const tx of receipts) {
      if (!tx.product) continue;
      const pid = String(tx.product._id);
      if (!productMap.has(pid)) {
        productMap.set(pid, {
          product: tx.product,
          totalRolls: 0,
          totalMetres: 0,
          receiptCount: 0,
        });
      }
      const entry = productMap.get(pid);
      entry.totalRolls += tx.quantityRolls || 0;
      entry.totalMetres = Number((entry.totalMetres + (tx.lengthM || 0)).toFixed(2));
      entry.receiptCount += 1;
    }

    res.json({
      vendor,
      receipts,
      productsSupplied: Array.from(productMap.values()),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load vendor history', error: error.message });
  }
});

// POST /api/vendors - create a new vendor
router.post('/', async (req, res) => {
  try {
    const { name, contactPerson, phone, email, address, gstNumber } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Vendor name is required.' });
    }

    const vendor = await Vendor.create({
      name: name.trim(),
      contactPerson: (contactPerson || '').trim(),
      phone: (phone || '').trim(),
      email: (email || '').trim(),
      address: (address || '').trim(),
      gstNumber: (gstNumber || '').trim(),
    });

    res.status(201).json({ vendor });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to create vendor' });
  }
});

// PUT /api/vendors/:id - update vendor details
router.put('/:id', async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }
    res.json({ vendor });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to update vendor' });
  }
});

module.exports = router;
