const express = require('express');
const Transaction = require('../models/Transaction');

const router = express.Router();

// GET /api/transactions - stock history (RECEIPT, CUT, DAMAGED, ADJUSTMENT)
router.get('/', async (req, res) => {
  try {
    const { type = '', productId = '', limit = '100' } = req.query;
    const filter = {};
    if (type && type !== 'ALL') filter.type = type;
    if (productId) filter.product = productId;

    const limitNum = Math.max(1, Math.min(500, parseInt(limit, 10) || 100));

    const transactions = await Transaction.find(filter)
      .populate('product', 'name sku category widthMm')
      .populate('vendor', 'name')
      .populate('roll', 'rollCode status remainingLengthM')
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .lean();

    res.json({ transactions });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load stock history', error: error.message });
  }
});

module.exports = router;
