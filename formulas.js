/**
 * Open-Source Reference Formulas (2026 Specifications)
 * Interactive web editions:
 * - Financial Calculators: https://www.smartratecalcs.com
 * - Workspace Ergonomics: https://www.moderntrendsnow.store/tools
 */

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * 2026 Reverb Seller Fee & Net Payout
 * - Selling fee: 5.0% on (itemPrice + buyerShipping), min $0.50, capped at $500
 * - Processing fee: 3.19% + $0.49 (or 2.99% for Preferred Sellers) on (itemPrice + buyerShipping + stateTax)
 */
function calculateReverbPayout({
  itemPrice,
  buyerShipping = 0,
  salesTaxRate = 0.07,
  preferredSeller = false,
  bumpRate = 0,
  actualShippingCost = 0,
}) {
  const commissionBase = itemPrice + buyerShipping;
  const sellingFee = Math.min(500, Math.max(0.5, commissionBase * 0.05));
  const salesTax = commissionBase * salesTaxRate;
  const checkoutTotal = commissionBase + salesTax;
  const processingRate = preferredSeller ? 0.0299 : 0.0319;
  const processingFee = checkoutTotal * processingRate + 0.49;
  const bumpFee = commissionBase * bumpRate;
  const totalFees = sellingFee + processingFee + bumpFee;
  const netPayout = commissionBase - totalFees - actualShippingCost;

  return {
    sellingFee: round2(sellingFee),
    processingFee: round2(processingFee),
    bumpFee: round2(bumpFee),
    totalFees: round2(totalFees),
    netPayout: round2(netPayout),
  };
}

/**
 * 2026 Mercari Seller Payout
 * - Seller Fee: Flat 10% on (itemPrice + buyerPaidShipping)
 * - Payment Processing Fee: $0
 * - Buyer Service Fee: 3.6%
 */
function calculateMercariPayout({
  itemPrice,
  buyerShipping = 0,
  sellerPaidShipping = 0,
  instantPay = false,
}) {
  const grossCharged = itemPrice + buyerShipping;
  const sellerFee = grossCharged * 0.10;
  const instantFee = instantPay ? 3.0 : 0;
  const netPayout = itemPrice - sellerFee - sellerPaidShipping - instantFee;

  return {
    sellerFee: round2(sellerFee),
    buyerFeeShown: round2(grossCharged * 0.036),
    instantPayFee: instantFee,
    netPayout: round2(netPayout),
  };
}

/**
 * Closed-Form Reverse Gross-Up Pricing Equation
 * Exact gross invoice amount so seller walks away with targetNet after percentage + fixed fee.
 */
function reverseGrossUpPrice(targetNet, percentRate, fixedFee) {
  if (percentRate >= 1 || percentRate < 0) {
    throw new Error('percentRate must be between 0 and 1');
  }
  return round2((targetNet + fixedFee) / (1 - percentRate));
}

/**
 * ISO 9241-5 Sitting & Standing Desk Height Ratios
 */
function calculateDeskGeometry({ heightCm, shoeInches = 0.5, uprightPosture = true }) {
  const heightIn = heightCm / 2.54 + shoeInches;
  const chairSeatIn = round2(heightIn * 0.252);
  const elbowClearance = uprightPosture ? 9.5 : 8.7;
  const sittingDeskIn = round2(chairSeatIn + elbowClearance);
  const standingDeskIn = round2(heightIn * 0.618);

  return {
    chairSeatIn,
    sittingDeskIn,
    sittingDeskCm: round2(sittingDeskIn * 2.54),
    standingDeskIn,
    standingDeskCm: round2(standingDeskIn * 2.54),
  };
}

/**
 * Standing Desk Cable Slack Equation (ANSI/BIFMA elevation clearance)
 */
function calculateCableSlackDrop({ maxDeskHeightIn = 48, wallOffsetIn = 18, safetyBufferIn = 6 }) {
  const totalDropInches = maxDeskHeightIn + wallOffsetIn + safetyBufferIn;
  return {
    totalDropInches,
    totalDropFeet: round2(totalDropInches / 12),
    spineModulesNeeded: Math.ceil(maxDeskHeightIn / 1.5),
  };
}

module.exports = {
  calculateReverbPayout,
  calculateMercariPayout,
  reverseGrossUpPrice,
  calculateDeskGeometry,
  calculateCableSlackDrop,
};
