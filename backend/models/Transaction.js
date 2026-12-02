const mongoose = require('mongoose');

/**
 * Transaction logs every stock receipt, tape cut, damaged mark, or adjustment
 * for complete auditability in Stock History and Admin Dashboard.
 */
const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['RECEIPT', 'CUT', 'DAMAGED', 'ADJUSTMENT'],
      required: true,
      index: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    roll: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roll',
    },
    rollCode: { type: String, trim: true, default: '' },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    quantityRolls: { type: Number, default: 1, min: 0 },
    lengthM: { type: Number, required: true, min: 0 },
    previousLengthM: { type: Number },
    remainingLengthM: { type: Number },
    performedBy: { type: String, trim: true, default: 'Shop Floor Staff' },
    reference: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
