const mongoose = require('mongoose');

/**
 * Roll represents an individual physical tape roll on the shelf.
 * Every roll has a unique rollCode and tracks its own remaining length.
 * Damaged or depleted rolls are excluded from available inventory.
 */
const rollSchema = new mongoose.Schema(
  {
    rollCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
    },
    originalLengthM: { type: Number, required: true, min: 0.1 },
    remainingLengthM: { type: Number, required: true, min: 0 },
    purchasePrice: { type: Number, min: 0, default: 0 },
    purchaseOrderRef: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['AVAILABLE', 'DEPLETED', 'DAMAGED'],
      default: 'AVAILABLE',
      index: true,
    },
    receivedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Roll', rollSchema);
