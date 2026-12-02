const express = require('express');
const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Vendor = require('../models/Vendor');
const Transaction = require('../models/Transaction');

const router = express.Router();

// GET /api/rolls - list rolls (filterable by productId and status)
router.get('/', async (req, res) => {
  try {
    const { productId, status } = req.query;
    const filter = {};
    if (productId) filter.product = productId;
    if (status) filter.status = status;

    const rolls = await Roll.find(filter)
      .populate('product', 'name sku category widthMm standardRollLengthM')
      .populate('vendor', 'name')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ rolls });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load rolls', error: error.message });
  }
});

// POST /api/rolls/stock-in - Add New Stock (creates individual rolls + RECEIPT transaction)
router.post('/stock-in', async (req, res) => {
  try {
    const {
      productId,
      vendorId,
      quantityRolls,
      lengthPerRollM,
      purchasePrice,
      purchaseOrderRef = '',
      notes = '',
      performedBy = 'Shop Floor Staff',
    } = req.body;

    const qty = parseInt(quantityRolls, 10);
    const len = Number(lengthPerRollM);

    if (!productId || !vendorId) {
      return res.status(400).json({ message: 'Product and Vendor are required.' });
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 500) {
      return res.status(400).json({ message: 'Number of rolls must be an integer between 1 and 500.' });
    }
    if (!Number.isFinite(len) || len <= 0) {
      return res.status(400).json({ message: 'Length per roll must be greater than 0.' });
    }

    const [product, vendor] = await Promise.all([
      Product.findById(productId),
      Vendor.findById(vendorId),
    ]);

    if (!product) return res.status(404).json({ message: 'Selected product not found.' });
    if (!product.isActive) return res.status(400).json({ message: 'Cannot add stock to an inactive product.' });
    if (!vendor) return res.status(404).json({ message: 'Selected vendor not found.' });

    const unitCost = purchasePrice !== undefined && purchasePrice !== '' ? Number(purchasePrice) : product.purchasePrice;
    const batchStamp = Date.now().toString(36).toUpperCase();
    const skuTag = product.sku.replace(/[^A-Z0-9]/g, '').slice(-6);

    const rollsToCreate = [];
    for (let i = 1; i <= qty; i++) {
      const seq = String(i).padStart(2, '0');
      rollsToCreate.push({
        rollCode: `RL-${skuTag}-${batchStamp}-${seq}`,
        product: product._id,
        vendor: vendor._id,
        originalLengthM: len,
        remainingLengthM: len,
        purchasePrice: unitCost,
        purchaseOrderRef: purchaseOrderRef.trim(),
        status: 'AVAILABLE',
      });
    }

    const createdRolls = await Roll.insertMany(rollsToCreate);
    const totalLengthM = Number((qty * len).toFixed(2));
    const rollCodeSummary =
      createdRolls.length === 1
        ? createdRolls[0].rollCode
        : `${createdRolls[0].rollCode} .. ${createdRolls[createdRolls.length - 1].rollCode}`;

    const transaction = await Transaction.create({
      type: 'RECEIPT',
      product: product._id,
      roll: createdRolls[0]._id,
      rollCode: rollCodeSummary,
      vendor: vendor._id,
      quantityRolls: qty,
      lengthM: totalLengthM,
      previousLengthM: 0,
      remainingLengthM: totalLengthM,
      performedBy: performedBy.trim() || 'Shop Floor Staff',
      reference: purchaseOrderRef.trim(),
      notes: notes.trim() || `Received ${qty} roll(s) × ${len}m from ${vendor.name}`,
    });

    res.status(201).json({
      message: `Added ${qty} roll(s) (${totalLengthM}m) to ${product.name}`,
      rolls: createdRolls,
      transaction,
    });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to add stock' });
  }
});

// POST /api/rolls/cut - Tape Cutting / Stock Reduction on a specific roll
router.post('/cut', async (req, res) => {
  try {
    const {
      rollId,
      cutLengthM,
      performedBy = 'Shop Floor Staff',
      reference = '',
      notes = '',
    } = req.body;

    const cutLen = Number(cutLengthM);
    if (!rollId) {
      return res.status(400).json({ message: 'Please select a roll to cut from.' });
    }
    if (!Number.isFinite(cutLen) || cutLen <= 0) {
      return res.status(400).json({ message: 'Cutting length must be greater than 0 metres.' });
    }

    const roll = await Roll.findById(rollId).populate('product', 'name sku');
    if (!roll) {
      return res.status(404).json({ message: 'Selected roll not found.' });
    }
    if (roll.status !== 'AVAILABLE') {
      return res.status(400).json({ message: `Roll ${roll.rollCode} is ${roll.status} and cannot be cut.` });
    }
    if (cutLen > roll.remainingLengthM) {
      return res.status(400).json({
        message: `Cannot cut ${cutLen}m: roll ${roll.rollCode} only has ${roll.remainingLengthM}m remaining.`,
      });
    }

    const previousLengthM = roll.remainingLengthM;
    const newRemaining = Number((previousLengthM - cutLen).toFixed(2));

    roll.remainingLengthM = newRemaining <= 0 ? 0 : newRemaining;
    if (roll.remainingLengthM === 0) {
      roll.status = 'DEPLETED';
    }
    await roll.save();

    const transaction = await Transaction.create({
      type: 'CUT',
      product: roll.product._id,
      roll: roll._id,
      rollCode: roll.rollCode,
      vendor: roll.vendor,
      quantityRolls: 1,
      lengthM: cutLen,
      previousLengthM,
      remainingLengthM: roll.remainingLengthM,
      performedBy: performedBy.trim() || 'Shop Floor Staff',
      reference: reference.trim(),
      notes: notes.trim() || `Cut ${cutLen}m from ${roll.rollCode}; ${roll.remainingLengthM}m remaining`,
    });

    res.json({
      message: `Cut ${cutLen}m from ${roll.rollCode}. Remaining: ${roll.remainingLengthM}m.`,
      roll,
      transaction,
    });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to record tape cut' });
  }
});

// POST /api/rolls/mark-damaged - Exclude damaged/unusable roll from available inventory
router.post('/mark-damaged', async (req, res) => {
  try {
    const { rollId, performedBy = 'Shop Floor Staff', notes = '' } = req.body;
    if (!rollId) {
      return res.status(400).json({ message: 'Roll ID is required.' });
    }

    const roll = await Roll.findById(rollId);
    if (!roll) {
      return res.status(404).json({ message: 'Roll not found.' });
    }
    if (roll.status === 'DAMAGED') {
      return res.status(400).json({ message: 'Roll is already marked as damaged.' });
    }

    const previousLengthM = roll.remainingLengthM;
    roll.status = 'DAMAGED';
    await roll.save();

    const transaction = await Transaction.create({
      type: 'DAMAGED',
      product: roll.product,
      roll: roll._id,
      rollCode: roll.rollCode,
      vendor: roll.vendor,
      quantityRolls: 1,
      lengthM: previousLengthM,
      previousLengthM,
      remainingLengthM: 0,
      performedBy: performedBy.trim() || 'Shop Floor Staff',
      notes: notes.trim() || `Marked roll ${roll.rollCode} as damaged/unusable`,
    });

    res.json({
      message: `Roll ${roll.rollCode} marked as damaged and excluded from available inventory.`,
      roll,
      transaction,
    });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to mark roll as damaged' });
  }
});

module.exports = router;
