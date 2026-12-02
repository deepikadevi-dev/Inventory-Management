const express = require('express');
const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Transaction = require('../models/Transaction');

const router = express.Router();

// GET /api/dashboard - Admin Portal KPIs, low-stock alerts, category breakdown, recent movements
router.get('/', async (req, res) => {
  try {
    const [activeProducts, availableRolls, recentTransactions] = await Promise.all([
      Product.find({ isActive: true }).lean(),
      Roll.find({ status: 'AVAILABLE', remainingLengthM: { $gt: 0 } })
        .populate('product', 'category standardRollLengthM purchasePrice')
        .lean(),
      Transaction.find()
        .populate('product', 'name sku category')
        .populate('vendor', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    const productRollMap = new Map();
    const categoryMap = new Map();
    let totalAvailableMetres = 0;
    let totalInventoryValue = 0;

    for (const roll of availableRolls) {
      const pid = String(roll.product?._id || roll.product);
      if (!productRollMap.has(pid)) {
        productRollMap.set(pid, { rolls: 0, metres: 0 });
      }
      const pEntry = productRollMap.get(pid);
      pEntry.rolls += 1;
      pEntry.metres += roll.remainingLengthM;

      totalAvailableMetres += roll.remainingLengthM;

      const stdLen = roll.product?.standardRollLengthM || 50;
      const unitPrice = roll.purchasePrice || roll.product?.purchasePrice || 0;
      totalInventoryValue += (roll.remainingLengthM / stdLen) * unitPrice;

      const cat = roll.product?.category || 'Other';
      if (!categoryMap.has(cat)) {
        categoryMap.set(cat, { category: cat, rolls: 0, metres: 0 });
      }
      const cEntry = categoryMap.get(cat);
      cEntry.rolls += 1;
      cEntry.metres = Number((cEntry.metres + roll.remainingLengthM).toFixed(2));
    }

    const lowStockProducts = [];
    for (const product of activeProducts) {
      const stats = productRollMap.get(String(product._id)) || { rolls: 0, metres: 0 };
      const metres = Number(stats.metres.toFixed(2));
      if (stats.rolls < product.minStockRolls || metres < product.minStockMetres) {
        lowStockProducts.push({
          _id: product._id,
          name: product.name,
          sku: product.sku,
          category: product.category,
          availableRolls: stats.rolls,
          totalLengthM: metres,
          minStockRolls: product.minStockRolls,
          minStockMetres: product.minStockMetres,
        });
      }
    }

    res.json({
      totalProducts: activeProducts.length,
      totalAvailableRolls: availableRolls.length,
      totalAvailableMetres: Number(totalAvailableMetres.toFixed(2)),
      totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
      lowStockCount: lowStockProducts.length,
      lowStockProducts: lowStockProducts.slice(0, 50),
      categoryBreakdown: Array.from(categoryMap.values()).sort((a, b) => b.metres - a.metres),
      recentTransactions,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load dashboard metrics', error: error.message });
  }
});

module.exports = router;
