// Rates requested in the brief. Historical TRAIN brackets are NOT the current 2023+ brackets.
// TODO: Have a Philippine tax professional approve current-year rules before production use.
export const TAX_RATES = {
  percentage: 0.03, flat: 0.08, individualAllowance: 250_000,
  corporate: 0.25, smallCorporate: 0.20, mcit: 0.02,
  graduated: [
    { over: 0, base: 0, rate: 0 },
    { over: 250_000, base: 0, rate: 0.20 },
    { over: 400_000, base: 30_000, rate: 0.25 },
    { over: 800_000, base: 130_000, rate: 0.30 },
    { over: 2_000_000, base: 490_000, rate: 0.32 },
    { over: 8_000_000, base: 2_410_000, rate: 0.35 },
  ],
} as const;
export const ACCESS_DAYS = 60;
export const FILING_PRICE = 500;
