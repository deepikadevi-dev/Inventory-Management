const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const Vendor = require('./models/Vendor');
const Roll = require('./models/Roll');
const Transaction = require('./models/Transaction');

dotenv.config();

const VENDORS = [
  {
    name: 'Apex Polymer Tapes Pvt Ltd',
    contactPerson: 'Rajesh Sharma',
    phone: '+91 98401 22310',
    email: 'orders@apexpolymer.in',
    address: 'Plot 42, SIPCOT Industrial Park, Sriperumbudur, TN 602105',
    gstNumber: '33AABCA4821M1Z5',
  },
  {
    name: 'Kovai Industrial Adhesives',
    contactPerson: 'Meenakshi Sundaram',
    phone: '+91 98422 77814',
    email: 'sales@kovaiadhesives.com',
    address: '18 Avinashi Road, Peelamedu, Coimbatore, TN 641004',
    gstNumber: '33AAACK9102D1Z2',
  },
  {
    name: 'Bharat BondTech Supplies',
    contactPerson: 'Vikram Deshmukh',
    phone: '+91 98220 51903',
    email: 'supply@bharatbondtech.in',
    address: 'Sector 7, Bhosari MIDC, Pune, MH 411026',
    gstNumber: '27AAACB7741P1Z9',
  },
  {
    name: 'Nippon Coat & Film India',
    contactPerson: 'Arjun Nair',
    phone: '+91 99001 44582',
    email: 'india.sales@nipponcoat.co.in',
    address: '88 Bommasandra Industrial Area, Bengaluru, KA 560099',
    gstNumber: '29AAACN3319K1Z1',
  },
  {
    name: 'Haryana Automotive Foams',
    contactPerson: 'Sandeep Yadav',
    phone: '+91 98112 66409',
    email: 'dispatch@haryanafoams.com',
    address: 'Plot 119, IMT Manesar, Gurugram, HR 122052',
    gstNumber: '06AAACH5580Q1Z4',
  },
  {
    name: 'Deccan Precision Slitters',
    contactPerson: 'Kavitha Reddy',
    phone: '+91 98490 31877',
    email: 'support@deccanslitters.in',
    address: 'Phase II, Jeedimetla Industrial Estate, Hyderabad, TS 500055',
    gstNumber: '36AAACD6211R1Z8',
  },
  {
    name: 'Western Acrylic Systems',
    contactPerson: 'Nikhil Patel',
    phone: '+91 98250 88219',
    email: 'b2b@westernacrylic.com',
    address: 'GIDC Estate, Sanand, Ahmedabad, GJ 382110',
    gstNumber: '24AAACW1940L1Z3',
  },
  {
    name: 'Vanguard Tape Convertors',
    contactPerson: 'Priya Menon',
    phone: '+91 97909 15632',
    email: 'procurement@vanguardtapes.in',
    address: 'Ambattur Industrial Estate, Chennai, TN 600058',
    gstNumber: '33AAACV8832N1Z7',
  },
];

const CATEGORIES = [
  {
    name: 'VHB Acrylic Foam',
    code: 'VHB',
    series: ['4910 Clear', '4941 Grey', '4950 White', '5952 Black', '5925 Structural'],
    widths: [9, 12, 19, 25, 38, 50, 75],
    thicknesses: [0.5, 0.8, 1.1, 1.6, 2.0],
    lengths: [33, 50, 66],
    basePrice: 1850,
  },
  {
    name: 'Harness & Wire Wrap',
    code: 'HWW',
    series: ['PET Fleece', 'PVC Flame-Retardant', 'Cloth Abrasion', 'Foil Shield', 'High-Temp Glass'],
    widths: [9, 12, 19, 25, 30, 38, 50],
    thicknesses: [0.13, 0.18, 0.25, 0.3, 0.35],
    lengths: [25, 50, 100],
    basePrice: 640,
  },
  {
    name: 'High-Temp Masking',
    code: 'HTM',
    series: ['Crepe 140C', 'Fine-Line Paint', 'Polyimide Kapton', 'Green Polyester', 'Powder-Coat Blue'],
    widths: [6, 12, 19, 25, 38, 50, 75],
    thicknesses: [0.08, 0.11, 0.14, 0.16, 0.18],
    lengths: [33, 50, 66],
    basePrice: 780,
  },
  {
    name: 'NVH & Acoustic',
    code: 'NVH',
    series: ['EPDM Closed-Cell', 'PU Acoustic Foam', 'UHMW Anti-Squeak', 'Butyl Dampening', 'Flocked Felt'],
    widths: [10, 15, 20, 25, 40, 50, 75],
    thicknesses: [0.5, 1.0, 2.0, 3.0, 5.0],
    lengths: [25, 33, 50],
    basePrice: 1420,
  },
  {
    name: 'Emblem & Trim Mounting',
    code: 'ETM',
    series: ['PE Foam Black', 'Badge Die-Cut', 'Weatherstrip Bond', 'Spoiler Structural', 'Moulding Pro'],
    widths: [6, 9, 12, 15, 19, 25, 38],
    thicknesses: [0.4, 0.8, 1.0, 1.2, 1.5],
    lengths: [33, 50, 100],
    basePrice: 1290,
  },
  {
    name: 'Surface Protection',
    code: 'SPR',
    series: ['PE Transit Clear', 'UV Paint Guard', 'Door-Sill Shield', 'Chrome Polish Film', 'EV Battery Wrap'],
    widths: [25, 50, 75, 100, 150, 200, 300],
    thicknesses: [0.05, 0.07, 0.1, 0.15, 0.2],
    lengths: [50, 100, 150],
    basePrice: 950,
  },
];

const BRANDS = ['Motobond Pro', '3M Automotive', 'Tesa Auto', 'Nitto Denko', 'Avery Dennison'];

function generate210Products() {
  const products = [];
  let counter = 1;

  for (const cat of CATEGORIES) {
    // 5 series × 7 widths = 35 products per category × 6 categories = 210 products
    for (let sIdx = 0; sIdx < cat.series.length; sIdx++) {
      for (let wIdx = 0; wIdx < cat.widths.length; wIdx++) {
        const seriesName = cat.series[sIdx];
        const widthMm = cat.widths[wIdx];
        const thicknessMm = cat.thicknesses[(sIdx + wIdx) % cat.thicknesses.length];
        const standardRollLengthM = cat.lengths[(sIdx + wIdx) % cat.lengths.length];
        const brand = BRANDS[(counter + sIdx) % BRANDS.length];

        const widthFactor = Math.max(0.6, widthMm / 25);
        const purchasePrice = Math.round(cat.basePrice * widthFactor * (1 + sIdx * 0.08));
        const sellingPrice = Math.round(purchasePrice * 1.28);

        const sku = `MB-${cat.code}-${String(counter).padStart(3, '0')}`;
        const name = `${brand} ${seriesName} ${widthMm}mm Tape`;

        products.push({
          name,
          sku,
          category: cat.name,
          widthMm,
          thicknessMm,
          brand,
          standardRollLengthM,
          purchasePrice,
          sellingPrice,
          minStockRolls: 3,
          minStockMetres: standardRollLengthM * 2,
          isActive: true,
        });

        counter++;
      }
    }
  }

  return products;
}

async function seedDatabase() {
  await connectDB();

  console.log('Clearing existing Motobond inventory collections...');
  await Promise.all([
    Product.deleteMany({}),
    Vendor.deleteMany({}),
    Roll.deleteMany({}),
    Transaction.deleteMany({}),
  ]);

  const createdVendors = await Vendor.insertMany(VENDORS);
  console.log(`Inserted ${createdVendors.length} vendors.`);

  const productData = generate210Products();
  const createdProducts = await Product.insertMany(productData);
  console.log(`Inserted ${createdProducts.length} tape products.`);

  const rollsToInsert = [];
  const transactionsToInsert = [];
  let rollSeq = 10001;

  for (let i = 0; i < createdProducts.length; i++) {
    const product = createdProducts[i];
    const primaryVendor = createdVendors[i % createdVendors.length];
    const secondaryVendor = createdVendors[(i + 3) % createdVendors.length];

    // Make ~14 products intentionally low-stock so Admin Dashboard alerts are immediately visible
    const isLowStockSample = i % 15 === 0;
    const rollCount = isLowStockSample ? 1 : 3 + (i % 3); // 1 roll or 3-5 rolls

    for (let r = 0; r < rollCount; r++) {
      const vendor = r % 2 === 0 ? primaryVendor : secondaryVendor;
      const origLen = product.standardRollLengthM;
      // Leave first roll of every 4th product partially cut (e.g. 65% remaining)
      const isPartiallyCut = !isLowStockSample && r === 0 && i % 4 === 0;
      const cutAmt = isPartiallyCut ? Math.round(origLen * 0.35) : 0;
      const remLen = origLen - cutAmt;
      const rollCode = `RL-${rollSeq++}`;

      rollsToInsert.push({
        rollCode,
        product: product._id,
        vendor: vendor._id,
        originalLengthM: origLen,
        remainingLengthM: remLen,
        purchasePrice: product.purchasePrice,
        purchaseOrderRef: `PO-2026-${String(100 + (i % 40))}`,
        status: 'AVAILABLE',
      });
    }
  }

  const createdRolls = await Roll.insertMany(rollsToInsert);
  console.log(`Inserted ${createdRolls.length} individual rolls.`);

  // Mark 2 sample rolls as DAMAGED so exclusion logic is demonstrated
  for (let d = 5; d <= 12; d += 7) {
    if (createdRolls[d]) {
      createdRolls[d].status = 'DAMAGED';
      await createdRolls[d].save();
      transactionsToInsert.push({
        type: 'DAMAGED',
        product: createdRolls[d].product,
        roll: createdRolls[d]._id,
        rollCode: createdRolls[d].rollCode,
        vendor: createdRolls[d].vendor,
        quantityRolls: 1,
        lengthM: createdRolls[d].remainingLengthM,
        previousLengthM: createdRolls[d].remainingLengthM,
        remainingLengthM: 0,
        performedBy: 'QA Inspector',
        reference: 'QA-HOLD-01',
        notes: 'Adhesive edge damage noticed during shelf audit',
      });
    }
  }

  // Create realistic recent RECEIPT & CUT transactions for history & dashboard
  for (let t = 0; t < 30; t++) {
    const roll = createdRolls[t * 10];
    if (!roll) continue;

    transactionsToInsert.push({
      type: 'RECEIPT',
      product: roll.product,
      roll: roll._id,
      rollCode: roll.rollCode,
      vendor: roll.vendor,
      quantityRolls: 2,
      lengthM: roll.originalLengthM * 2,
      previousLengthM: 0,
      remainingLengthM: roll.originalLengthM * 2,
      performedBy: 'Receiving Desk',
      reference: roll.purchaseOrderRef,
      notes: 'Scheduled bulk vendor delivery',
    });

    if (roll.remainingLengthM < roll.originalLengthM) {
      const cutLength = roll.originalLengthM - roll.remainingLengthM;
      transactionsToInsert.push({
        type: 'CUT',
        product: roll.product,
        roll: roll._id,
        rollCode: roll.rollCode,
        vendor: roll.vendor,
        quantityRolls: 1,
        lengthM: cutLength,
        previousLengthM: roll.originalLengthM,
        remainingLengthM: roll.remainingLengthM,
        performedBy: 'Production Line A',
        reference: `JOB-${4100 + t}`,
        notes: `Cut ${cutLength}m for automotive trim assembly; returned ${roll.remainingLengthM}m to shelf`,
      });
    }
  }

  await Transaction.insertMany(transactionsToInsert);
  console.log(`Inserted ${transactionsToInsert.length} sample stock transactions.`);
  console.log('Motobond Industries seed complete!');

  await mongoose.connection.close();
  process.exit(0);
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
