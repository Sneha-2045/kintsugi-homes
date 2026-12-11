import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateInvestmentCashFlow, calculateMortgage, calculatePropertyRoi, calculateRentalAffordability, calculateRentalYield, calculateComparisonMetrics, formatMoney, monthlyPrincipalAndInterest, roundMoney } from "./investment-calculators.ts";

test("rental yield calculates gross and net returns and treats omitted costs as zero", () => {
  const result = calculateRentalYield({ purchasePrice: 300_000, monthlyRent: 2_200, annualTaxes: 3_600, annualInsurance: 1_500, annualMaintenance: 1_800 });
  assert.equal(result.annualRent, 26_400);
  assert.equal(result.annualExpenses, 6_900);
  assert.equal(result.netAnnualIncome, 19_500);
  assert.equal(result.grossYield, 8.8);
  assert.equal(result.netYield, 6.5);
});

test("ROI separates gross rental income, operating profit, appreciation and selling costs", () => {
  const result = calculatePropertyRoi({ purchasePrice: 300_000, downPayment: 60_000, closingCosts: 9_000, renovationCosts: 5_000, monthlyRent: 2_200, annualOperatingExpenses: 9_000, annualAppreciationPercent: 3, holdingYears: 5, sellingCosts: 20_000 });
  assert.equal(result.initialCashInvestment, 74_000);
  assert.equal(result.totalRentalIncome, 132_000);
  assert.equal(result.totalRentalProfit, 87_000);
  assert.equal(result.futureValue, 347_782.22);
  assert.equal(result.totalReturn, 114_782.22);
  assert.ok(result.annualizedReturn != null);
});

test("zero interest mortgage divides principal evenly and includes escrow expenses", () => {
  const p = monthlyPrincipalAndInterest(120_000, 0, 10);
  assert.equal(p.payment, 1_000);
  assert.equal(p.totalInterest, 0);
  assert.equal(p.schedule.length, 120);
  const mortgage = calculateMortgage({ propertyPrice: 300_000, downPaymentPercent: 20, annualInterestPercent: 0, years: 30, annualPropertyTax: 3_600, annualInsurance: 1_200, monthlyHoa: 75, monthlyPmi: 25 });
  assert.equal(mortgage.principalAndInterest, 666.67);
  assert.equal(mortgage.totalMonthlyPayment, 1_166.67);
  assert.equal(mortgage.schedule.length, 360);
});

test("30-year fixed-rate mortgage amortizes the full balance", () => {
  const result = calculateMortgage({ propertyPrice: 300_000, downPaymentPercent: 20, annualInterestPercent: 6.5, years: 30 });
  assert.ok(Math.abs(result.principalAndInterest - 1_516.94) < 0.02);
  assert.equal(result.schedule.length, 360);
  assert.equal(result.schedule.at(-1)?.balance, 0);
  assert.ok(result.totalInterest > 0);
});

test("mortgage accepts fixed down payment amount and rejects a down payment over price", () => {
  assert.equal(calculateMortgage({ propertyPrice: 200_000, downPaymentAmount: 50_000, annualInterestPercent: 5, years: 15 }).loanPrincipal, 150_000);
  assert.throws(() => calculateMortgage({ propertyPrice: 200_000, downPaymentAmount: 200_001, annualInterestPercent: 5, years: 15 }), /cannot exceed/);
});

test("rental affordability chooses the more conservative gross and net budget", () => {
  const result = calculateRentalAffordability({ monthlyGrossIncome: 6_000, monthlyNetIncome: 4_600, existingDebtPayments: 450, otherExpenses: 700, rentToIncomePercent: 30 });
  assert.equal(result.grossBudget, 1_800);
  assert.equal(result.netBudget, 3_450);
  assert.equal(result.recommendedRent, 1_800);
  assert.equal(result.disposable, 1_650);
});

test("cash-flow NOI excludes debt service and negative cash flow remains negative", () => {
  const result = calculateInvestmentCashFlow({ monthlyRent: 2_000, monthlyMortgage: 1_700, annualTaxes: 1_200, annualInsurance: 1_200, annualMaintenance: 1_200, purchasePrice: 250_000, downPayment: 50_000 });
  assert.equal(result.operatingExpenses, 300);
  assert.equal(result.noi, 1_700);
  assert.equal(result.monthlyCashFlow, 0);
  const negative = calculateInvestmentCashFlow({ monthlyRent: 1_500, monthlyMortgage: 1_400, annualTaxes: 2_400, purchasePrice: 250_000, downPayment: 50_000 });
  assert.equal(negative.monthlyCashFlow, -100);
  assert.ok(negative.cashOnCashReturn! < 0);
});

test("cash-flow vacancy is excluded from NOI income and break-even occupancy", () => {
  const result = calculateInvestmentCashFlow({ monthlyRent: 2_000, additionalMonthlyIncome: 100, monthlyMortgage: 1_000, vacancyAllowance: 100, annualTaxes: 1_200, purchasePrice: 200_000, downPayment: 40_000 });
  assert.equal(result.grossIncome, 2_100);
  assert.equal(result.effectiveGrossIncome, 2_000);
  assert.equal(result.noi, 1_900);
  assert.equal(result.monthlyCashFlow, 900);
  assert.equal(result.breakEvenOccupancy, 50);
});

test("rejects zero or negative purchase prices, negative expenses, and invalid terms", () => {
  assert.throws(() => calculateRentalYield({ purchasePrice: 0, monthlyRent: 1_000 }), /greater than/);
  assert.throws(() => calculateRentalYield({ purchasePrice: 100_000, monthlyRent: 1_000, annualTaxes: -1 }), /must be at least/);
  assert.throws(() => monthlyPrincipalAndInterest(100_000, 5, 0), /must be greater than 1/);
});

test("comparison leaves incomplete metrics unavailable instead of treating blanks as zero", () => {
  const metrics = calculateComparisonMetrics({ name: "Incomplete", currency: "USD", purchasePrice: 100_000, monthlyRent: 1_000 });
  assert.equal(metrics.grossYield, 12);
  assert.equal(metrics.annualExpenses, undefined);
  assert.equal(metrics.netYield, undefined);
  assert.equal(metrics.annualCashFlow, undefined);
  assert.equal(metrics.pricePerSquareFoot, undefined);
  assert.equal(metrics.estimatedMortgagePayment, undefined);
});

test("separate currencies format independently and never convert values", () => {
  assert.equal(roundMoney(1_000.129, "USD"), 1_000.13);
  assert.equal(roundMoney(1_000.6, "JPY"), 1_001);
  assert.match(formatMoney(1234.5, "EUR"), /€|EUR/);
  assert.match(formatMoney(1234, "JPY"), /¥|JPY/);
});

test("large values stay bounded and arithmetic rejects overflow", () => {
  assert.equal(roundMoney(1_000_000_000_000), 1_000_000_000_000);
  assert.throws(() => roundMoney(1_000_000_000_001), /supported range/);
  assert.throws(() => calculateRentalYield({ purchasePrice: 1, monthlyRent: 1_000_000_000_000 }), /supported range/);
});
