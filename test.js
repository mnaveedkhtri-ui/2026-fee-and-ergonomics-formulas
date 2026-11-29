const assert = require('assert');
const {
  calculateReverbPayout,
  calculateMercariPayout,
  calculateVenmoBusinessPayout,
  calculateGatewayPayout,
  reverseGrossUpPrice,
  calculateDeskGeometry,
  calculateChairFootrestLift,
  calculateCableSlackDrop,
} = require('./formulas');

// 1. Reverb $500 cap verification above $10,000
const revHigh = calculateReverbPayout({ itemPrice: 12000, buyerShipping: 0, salesTaxRate: 0.07 });
assert.strictEqual(revHigh.sellingFee, 500, 'Reverb selling fee should cap at $500 above $10k');

// 2. Mercari 10% on item + buyer shipping
const merc = calculateMercariPayout({ itemPrice: 100, buyerShipping: 15, instantPay: true });
assert.strictEqual(merc.sellerFee, 11.5, 'Mercari 10% fee applies to item + buyer shipping');
assert.strictEqual(merc.netPayout, 85.5, 'Mercari net payout with $3 Instant Pay');

// 3. Venmo Business QR vs Online checkout
const venmoQr = calculateVenmoBusinessPayout({ grossUsd: 100, mode: 'qr' });
assert.strictEqual(venmoQr.processingFee, 2.0, 'Venmo QR fee is $2.00 on $100');
const venmoOnline = calculateVenmoBusinessPayout({ grossUsd: 100, mode: 'online' });
assert.strictEqual(venmoOnline.processingFee, 3.98, 'Venmo Online fee is $3.98 on $100');

// 4. PayPal Commercial & Reverse Gross-Up
const pp = calculateGatewayPayout({ grossUsd: 100, percentRate: 0.0349, fixedFeeUsd: 0.49 });
assert.strictEqual(pp.netPayout, 96.02, 'PayPal net payout on $100');
const gross = reverseGrossUpPrice(100, 0.019, 0.10);
assert.strictEqual(gross, 102.04, 'Venmo QR reverse gross-up for $100 net');

// 5. ISO 9241-5 Desk Height Geometry (175 cm)
const geom = calculateDeskGeometry({ heightCm: 175, shoeInches: 0.5 });
assert(geom.sittingDeskIn >= 26.5 && geom.sittingDeskIn <= 27.6, 'Seated height within ergonomic range');
assert(geom.standingDeskIn >= 42.0 && geom.standingDeskIn <= 43.5, 'Standing height within ergonomic range');
assert(geom.mismatchVs29InDesk > 1.5, '29-inch fixed desk sits noticeably high for 175cm stature');

// 6. Standing Desk Cable Slack
const cable = calculateCableSlackDrop({ maxDeskHeightIn: 48, wallOffsetIn: 18, safetyBufferIn: 6 });
assert.strictEqual(cable.totalDropInches, 72, 'Total cord drop equals 72 inches');

// 7. Office Chair & Under-Desk Footrest Lift (173 cm on fixed 29" desk)
const chairFit = calculateChairFootrestLift({ heightCm: 173, deskHeightIn: 29.0, shoeInches: 0.5 });
assert(chairFit.footrestLiftIn >= 1.8 && chairFit.footrestLiftIn <= 2.6, 'Footrest lift matches 173cm height on 29in desk');

console.log('All 7 open-source formula verification test suites passed cleanly.');
