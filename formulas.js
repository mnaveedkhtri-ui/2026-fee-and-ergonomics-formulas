/**
 * Open-Source Reference Formulas (2026 Specifications)
 * Author: Muhammad Naveed Khatri
 * Full Datasets & Interactive Editions:
 * - Marketplace Fee Benchmark & JSON API: https://www.smartratecalcs.com/research/2026-marketplace-fee-index
 * - Ergonomic Desk Geometry Dataset: https://www.moderntrendsnow.store/research/2026-ergonomic-desk-standards
 */

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * 2026 Reverb Seller Fee & Net Payout
 * - Selling fee: 5.0% on (itemPrice + buyerShipping), min $0.50, capped at $500
 * - Processing fee: 3.19% + $0.49 (or 2.99% Preferred) on (itemPrice + buyerShipping + salesTax)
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
 * 2026 Venmo Business Profile Payout
 * - QR / In-App: 1.9% + $0.10
 * - Tap to Pay: 2.29% + $0.10
 * - Online Checkout: 3.49% + $0.49
 */
function calculateVenmoBusinessPayout({ grossUsd, mode = 'qr', instantTransfer = false }) {
  const schedules = {
    qr: { rate: 0.019, fixed: 0.1 },
    tap: { rate: 0.0229, fixed: 0.1 },
    online: { rate: 0.0349, fixed: 0.49 },
  };
  const cfg = schedules[mode] || schedules.qr;
  const processingFee = round2(grossUsd * cfg.rate + cfg.fixed);
  const netAfterProcessing = round2(grossUsd - processingFee);
  const transferFee = instantTransfer ? Math.min(25, round2(netAfterProcessing * 0.0175)) : 0;
  return {
    processingFee,
    instantTransferFee: transferFee,
    netPayout: round2(netAfterProcessing - transferFee),
  };
}

/**
 * 2026 PayPal Commercial & Stripe Card Net Payout
 */
function calculateGatewayPayout({ grossUsd, percentRate = 0.0349, fixedFeeUsd = 0.49, fxSpreadRate = 0 }) {
  const totalFee = round2(grossUsd * (percentRate + fxSpreadRate) + fixedFeeUsd);
  return {
    totalFee,
    netPayout: round2(grossUsd - totalFee),
    effectiveTakeRatePct: round2((totalFee / grossUsd) * 100),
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
    mismatchVs29InDesk: round2(29.0 - sittingDeskIn),
  };
}

/**
 * ISO 9241-5 Office Chair & Under-Desk Footrest Lift Calibration
 */
function calculateChairFootrestLift({ heightCm, deskHeightIn = 29.0, shoeInches = 0.5, mode = 'upright' }) {
  const heightIn = heightCm / 2.54 + shoeInches;
  const naturalPoplitealSeatIn = round2(heightIn * 0.252);
  const elbowClearance = mode === 'upright' ? 9.5 : 8.8;
  const deskMatchedSeatIn = round2(deskHeightIn - elbowClearance);
  const footrestLiftIn = round2(Math.max(0, deskMatchedSeatIn - naturalPoplitealSeatIn));
  return {
    naturalPoplitealSeatIn,
    deskMatchedSeatIn,
    footrestLiftIn,
    footrestLiftCm: round2(footrestLiftIn * 2.54),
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
  calculateVenmoBusinessPayout,
  calculateGatewayPayout,
  reverseGrossUpPrice,
  calculateDeskGeometry,
  calculateChairFootrestLift,
  calculateCableSlackDrop,
};
