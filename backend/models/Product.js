const mongoose = require('mongoose');

/**
 * Product represents a type of automotive adhesive tape
 * (e.g., Motobond VHB 4910 Clear Acrylic 19mm).
 */
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    category: {
      type: String,
      required: true,
      trim: true,
      enum: [
        'VHB Acrylic Foam',
        'Harness & Wire Wrap',
        'High-Temp Masking',
        'NVH & Acoustic',
        'Emblem & Trim Mounting',
        'Surface Protection',
      ],
    },
    widthMm: { type: Number, required: true, min: 1 },
    thicknessMm: { type: Number, required: true, min: 0.01 },
    brand: { type: String, required: true, trim: true },
    standardRollLengthM: { type: Number, required: true, min: 1 },
    purchasePrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    minStockRolls: { type: Number, default: 3, min: 0 },
    minStockMetres: { type: Number, default: 100, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', sku: 'text', brand: 'text' });

module.exports = mongoose.model('Product', productSchema);
