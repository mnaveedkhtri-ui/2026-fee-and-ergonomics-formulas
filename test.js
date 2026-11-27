const assert = require('assert');
const {
  calculateReverbPayout,
  calculateMercariPayout,
  reverseGrossUpPrice,
  calculateDeskGeometry,
  calculateCableSlackDrop,
} = require('./formulas');

// 1. Reverb $500 cap verification above $10,000
const revHigh = calculateReverbPayout({ itemPrice: 12000, buyerShipping: 0, salesTaxRate: 0.07 });
assert.strictEqual(revHigh.sellingFee, 500, 'Reverb selling fee should cap at $500 above $10k');

// 2. Mercari 10% on item + buyer shipping
const merc = calculateMercariPayout({ itemPrice: 100, buyerShipping: 15, instantPay: true });
assert.strictEqual(merc.sellerFee, 11.5, 'Mercari 10% fee applies to item + buyer shipping');
assert.strictEqual(merc.netPayout, 85.5, 'Mercari net payout with $3 Instant Pay');

// 3. Reverse Gross-Up (Venmo Business QR 1.9% + $0.10)
const gross = reverseGrossUpPrice(100, 0.019, 0.10);
assert.strictEqual(gross, 102.04, 'Venmo QR reverse gross-up for $100 net');

// 4. ISO 9241-5 Desk Height Geometry (175 cm)
const geom = calculateDeskGeometry({ heightCm: 175, shoeInches: 0.5 });
assert(geom.sittingDeskIn >= 26.5 && geom.sittingDeskIn <= 27.6, 'Seated height within ergonomic range');
assert(geom.standingDeskIn >= 42.0 && geom.standingDeskIn <= 43.5, 'Standing height within ergonomic range');

// 5. Standing Desk Cable Slack
const cable = calculateCableSlackDrop({ maxDeskHeightIn: 48, wallOffsetIn: 18, safetyBufferIn: 6 });
assert.strictEqual(cable.totalDropInches, 72, 'Total cord drop equals 72 inches');

console.log('All 5 formula verification tests passed cleanly.');
