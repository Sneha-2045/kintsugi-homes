export type CurrencyCode = "USD" | "CAD" | "EUR" | "GBP" | "JPY" | "INR" | "AUD";
export const supportedCurrencies: CurrencyCode[] = [
  "USD",
  "CAD",
  "EUR",
  "GBP",
  "JPY",
  "INR",
  "AUD",
];
const MAX_AMOUNT = 1_000_000_000_000;

export function roundMoney(value: number, currency: CurrencyCode = "USD") {
  if (!Number.isFinite(value) || Math.abs(value) > MAX_AMOUNT)
    throw new Error("Enter a finite amount within the supported range.");
  const fractionDigits = currency === "JPY" ? 0 : 2;
  const scale = 10 ** fractionDigits;
  return Math.round((value + Number.EPSILON) * scale) / scale;
}

export function formatMoney(value: number | undefined, currency: CurrencyCode = "USD") {
  if (value == null || !Number.isFinite(value)) return "Not available";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "JPY" ? 0 : 2,
  }).format(value);
}

export function formatPercent(value: number | undefined, digits = 2) {
  return value == null || !Number.isFinite(value) ? "Not available" : `${value.toFixed(digits)}%`;
}

function amount(
  value: number | undefined,
  label: string,
  options: { minimum?: number; allowZero?: boolean } = {},
) {
  if (value == null || !Number.isFinite(value) || Math.abs(value) > MAX_AMOUNT)
    throw new Error(`${label} is required and must be within the supported range.`);
  const min = options.minimum ?? 0;
  if (value < min || (!options.allowZero && value === 0))
    throw new Error(`${label} must be ${options.allowZero ? "at least" : "greater than"} ${min}.`);
  return value;
}
function percent(value: number | undefined, label: string, minimum = 0, maximum = 100) {
  if (value == null || !Number.isFinite(value) || value < minimum || value > maximum)
    throw new Error(`${label} must be between ${minimum}% and ${maximum}%.`);
  return value / 100;
}
const roundPercent = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export type YieldInput = {
  purchasePrice: number;
  monthlyRent: number;
  annualTaxes?: number | undefined;
  annualInsurance?: number | undefined;
  annualMaintenance?: number | undefined;
  annualManagement?: number | undefined;
  otherAnnualExpenses?: number | undefined;
  vacancyRatePercent?: number | undefined;
  closingCosts?: number | undefined;
  currency?: CurrencyCode;
};
export function calculateRentalYield(input: YieldInput) {
  const price = amount(input.purchasePrice, "Purchase price");
  const rent = amount(input.monthlyRent, "Monthly rent", { allowZero: true });
  const expenses = [
    input.annualTaxes,
    input.annualInsurance,
    input.annualMaintenance,
    input.annualManagement,
    input.otherAnnualExpenses,
  ].reduce<number>(
    (sum, value) => sum + amount(value ?? 0, "Annual expense", { allowZero: true }),
    0,
  );
  const vacancyRate = percent(input.vacancyRatePercent ?? 0, "Vacancy rate");
  const annualRent = roundMoney(rent * 12, input.currency);
  const vacancyLoss = roundMoney(annualRent * vacancyRate, input.currency);
  const annualExpenses = roundMoney(expenses, input.currency);
  const closingCosts = amount(input.closingCosts ?? 0, "Closing costs", { allowZero: true });
  const netOperatingIncome = roundMoney(annualRent - vacancyLoss - annualExpenses, input.currency);
  const totalInvestmentCost = roundMoney(price + closingCosts, input.currency);
  return {
    monthlyRent: roundMoney(rent, input.currency),
    annualRent,
    vacancyLoss,
    effectiveGrossIncome: roundMoney(annualRent - vacancyLoss, input.currency),
    annualExpenses,
    netOperatingIncome,
    netAnnualIncome: netOperatingIncome,
    monthlyNetRentalIncome: roundMoney(netOperatingIncome / 12, input.currency),
    annualCashFlow: netOperatingIncome,
    totalInvestmentCost,
    grossYield: roundPercent((annualRent / price) * 100),
    netYield: roundPercent((netOperatingIncome / totalInvestmentCost) * 100),
  };
}

export type RoiInput = {
  purchasePrice: number;
  downPayment: number;
  closingCosts?: number | undefined;
  renovationCosts?: number | undefined;
  monthlyRent: number;
  annualOperatingExpenses?: number | undefined;
  annualDebtService?: number | undefined;
  annualAppreciationPercent: number;
  holdingYears: number;
  expectedSellingPrice?: number | undefined;
  outstandingMortgageBalanceAtSale?: number | undefined;
  sellingCosts?: number | undefined;
  currency?: CurrencyCode;
};
export function calculatePropertyRoi(input: RoiInput) {
  const price = amount(input.purchasePrice, "Purchase price");
  const down = amount(input.downPayment, "Down payment", { allowZero: true });
  if (down > price) throw new Error("Down payment cannot exceed purchase price.");
  const closing = amount(input.closingCosts ?? 0, "Closing costs", { allowZero: true });
  const renovation = amount(input.renovationCosts ?? 0, "Renovation costs", { allowZero: true });
  const rent = amount(input.monthlyRent, "Monthly rent", { allowZero: true });
  const operating = amount(input.annualOperatingExpenses ?? 0, "Annual operating expenses", {
    allowZero: true,
  });
  const debtService = amount(input.annualDebtService ?? 0, "Annual mortgage payments", {
    allowZero: true,
  });
  const appreciationRate = percent(
    input.annualAppreciationPercent,
    "Annual appreciation",
    -100,
    100,
  );
  const years = amount(input.holdingYears, "Holding period", { minimum: 1 });
  if (!Number.isInteger(years) || years > 100)
    throw new Error("Holding period must be a whole number from 1 to 100 years.");
  const selling = amount(input.sellingCosts ?? 0, "Selling costs", { allowZero: true });
  const mortgageAtSale = amount(
    input.outstandingMortgageBalanceAtSale ?? 0,
    "Outstanding mortgage balance at sale",
    { allowZero: true },
  );
  const financingSpecified =
    input.annualDebtService != null || input.outstandingMortgageBalanceAtSale != null;
  const initialCashInvestment = roundMoney(
    (financingSpecified ? down : price) + closing + renovation,
    input.currency,
  );
  const annualRentalProfit = roundMoney(rent * 12 - operating - debtService, input.currency);
  const totalRentalIncome = roundMoney(rent * 12 * years, input.currency);
  const totalExpenses = roundMoney((operating + debtService) * years, input.currency);
  const totalRentalProfit = roundMoney(annualRentalProfit * years, input.currency);
  const futureValue = roundMoney(
    input.expectedSellingPrice == null
      ? price * (1 + appreciationRate) ** years
      : amount(input.expectedSellingPrice, "Expected selling price"),
    input.currency,
  );
  const appreciation = roundMoney(futureValue - price, input.currency);
  const capitalGain = roundMoney(futureValue - price - renovation, input.currency);
  const saleProceeds = roundMoney(futureValue - selling - mortgageAtSale, input.currency);
  const totalReturn = roundMoney(
    totalRentalProfit + saleProceeds - initialCashInvestment,
    input.currency,
  );
  const cashOnCashRoi =
    initialCashInvestment > 0
      ? roundPercent((annualRentalProfit / initialCashInvestment) * 100)
      : undefined;
  const endingValue = initialCashInvestment + totalReturn;
  const annualizedReturn =
    initialCashInvestment > 0 && endingValue > 0
      ? roundPercent((endingValue / initialCashInvestment) ** (1 / years) * 100 - 100)
      : undefined;
  const roiPercent =
    initialCashInvestment > 0
      ? roundPercent((totalReturn / initialCashInvestment) * 100)
      : undefined;
  return {
    initialCashInvestment,
    totalInvestmentCost: roundMoney(price + closing + renovation, input.currency),
    annualRentalProfit,
    totalRentalIncome,
    totalExpenses,
    totalRentalProfit,
    futureValue,
    expectedSellingPrice: futureValue,
    appreciation,
    capitalGain,
    sellingCosts: roundMoney(selling, input.currency),
    outstandingMortgageBalanceAtSale: roundMoney(mortgageAtSale, input.currency),
    estimatedSellingProceeds: saleProceeds,
    saleProceedsBeforeDebt: roundMoney(futureValue - selling, input.currency),
    totalReturn,
    totalInvestmentReturn: totalReturn,
    roiPercent,
    cashOnCashRoi,
    annualizedReturn,
  };
}

export function monthlyPrincipalAndInterest(
  principal: number,
  annualRatePercent: number,
  years: number,
  extraMonthlyPayment = 0,
) {
  const loan = amount(principal, "Loan principal", { allowZero: true });
  const rate = percent(annualRatePercent, "Interest rate", 0, 100) / 12;
  const term = amount(years, "Loan duration", { minimum: 1 });
  const extra = amount(extraMonthlyPayment, "Extra monthly payment", { allowZero: true });
  if (!Number.isInteger(term) || term > 50)
    throw new Error("Loan duration must be a whole number from 1 to 50 years.");
  const payments = term * 12;
  if (loan === 0)
    return {
      payment: 0,
      actualMonthlyPayment: extra,
      extraMonthlyPayment: extra,
      totalInterest: 0,
      totalRepayment: 0,
      payoffMonths: 0,
      monthsSaved: 0,
      interestSaved: 0,
      schedule: [] as Array<{
        paymentNumber: number;
        principal: number;
        interest: number;
        payment: number;
        balance: number;
      }>,
    };
  const monthlyPayment =
    rate === 0
      ? loan / payments
      : (loan * rate * (1 + rate) ** payments) / ((1 + rate) ** payments - 1);
  let balance = loan;
  let totalInterest = 0;
  const schedule: Array<{
    paymentNumber: number;
    principal: number;
    interest: number;
    payment: number;
    balance: number;
  }> = [];
  for (let index = 0; index < payments && balance > 0.005; index += 1) {
    const interest = rate === 0 ? 0 : balance * rate;
    const payment = Math.min(balance + interest, monthlyPayment + extra);
    const principalPaid = Math.min(balance, payment - interest);
    balance = Math.max(0, balance - principalPaid);
    totalInterest += interest;
    schedule.push({
      paymentNumber: index + 1,
      principal: roundMoney(principalPaid),
      interest: roundMoney(interest),
      payment: roundMoney(payment),
      balance: roundMoney(balance),
    });
  }
  const baselineInterest = Math.max(0, monthlyPayment * payments - loan);
  return {
    payment: roundMoney(monthlyPayment),
    actualMonthlyPayment: roundMoney(monthlyPayment + extra),
    extraMonthlyPayment: roundMoney(extra),
    totalInterest: roundMoney(totalInterest),
    totalRepayment: roundMoney(loan + totalInterest),
    payoffMonths: schedule.length,
    monthsSaved: Math.max(0, payments - schedule.length),
    interestSaved: roundMoney(Math.max(0, baselineInterest - totalInterest)),
    schedule,
  };
}

export type MortgageInput = {
  propertyPrice: number;
  downPaymentAmount?: number | undefined;
  downPaymentPercent?: number | undefined;
  annualInterestPercent: number;
  years: 10 | 15 | 20 | 25 | 30;
  annualPropertyTax?: number | undefined;
  annualInsurance?: number | undefined;
  monthlyHoa?: number | undefined;
  monthlyPmi?: number | undefined;
  extraMonthlyPayment?: number | undefined;
  currency?: CurrencyCode;
};
export function calculateMortgage(input: MortgageInput) {
  const price = amount(input.propertyPrice, "Property price");
  const down =
    input.downPaymentAmount != null
      ? amount(input.downPaymentAmount, "Down payment", { allowZero: true })
      : price * percent(input.downPaymentPercent, "Down payment percentage");
  if (down > price) throw new Error("Down payment cannot exceed property price.");
  const result = monthlyPrincipalAndInterest(
    price - down,
    input.annualInterestPercent,
    input.years,
    input.extraMonthlyPayment ?? 0,
  );
  const tax = roundMoney(
    amount(input.annualPropertyTax ?? 0, "Annual property tax", { allowZero: true }) / 12,
    input.currency,
  );
  const insurance = roundMoney(
    amount(input.annualInsurance ?? 0, "Annual insurance", { allowZero: true }) / 12,
    input.currency,
  );
  const hoa = amount(input.monthlyHoa ?? 0, "Monthly HOA fees", { allowZero: true });
  const pmi = amount(input.monthlyPmi ?? 0, "Monthly PMI", { allowZero: true });
  const totalMonthlyPayment = roundMoney(
    result.payment + tax + insurance + hoa + pmi,
    input.currency,
  );
  return {
    loanPrincipal: roundMoney(price - down, input.currency),
    downPayment: roundMoney(down, input.currency),
    principalAndInterest: result.payment,
    extraMonthlyPayment: result.extraMonthlyPayment,
    actualPrincipalAndInterest: result.actualMonthlyPayment,
    monthlyTaxes: tax,
    monthlyInsurance: insurance,
    monthlyHoa: roundMoney(hoa, input.currency),
    monthlyPmi: roundMoney(pmi, input.currency),
    totalMonthlyPayment: roundMoney(
      totalMonthlyPayment + result.extraMonthlyPayment,
      input.currency,
    ),
    totalInterest: result.totalInterest,
    totalRepayment: result.totalRepayment,
    payoffMonths: result.payoffMonths,
    monthsSaved: result.monthsSaved,
    interestSaved: result.interestSaved,
    schedule: result.schedule,
  };
}

export type AffordabilityInput = {
  monthlyGrossIncome: number;
  monthlyNetIncome?: number | undefined;
  existingDebtPayments?: number | undefined;
  utilities?: number | undefined;
  otherExpenses?: number | undefined;
  desiredSavingsPercent?: number | undefined;
  rentToIncomePercent: number;
  currency?: CurrencyCode;
};
export function calculateRentalAffordability(input: AffordabilityInput) {
  const gross = amount(input.monthlyGrossIncome, "Monthly gross income", { allowZero: true });
  const net =
    input.monthlyNetIncome == null
      ? undefined
      : amount(input.monthlyNetIncome, "Monthly net income", { allowZero: true });
  const debt = amount(input.existingDebtPayments ?? 0, "Existing debt payments", {
    allowZero: true,
  });
  const utilities = amount(input.utilities ?? 0, "Monthly utilities", { allowZero: true });
  const expenses = amount(input.otherExpenses ?? 0, "Other monthly expenses", { allowZero: true });
  const savingsRate = percent(
    input.desiredSavingsPercent ?? 0,
    "Desired savings percentage",
    0,
    100,
  );
  const ratio = percent(input.rentToIncomePercent, "Rent-to-income target", 1, 100);
  const grossBudget = roundMoney(gross * ratio, input.currency);
  const savings = net == null ? 0 : net * savingsRate;
  const netBudget =
    net == null
      ? undefined
      : roundMoney(Math.max(0, net - debt - utilities - expenses - savings), input.currency);
  const maximumRent = netBudget ?? grossBudget;
  const recommendedRent = netBudget == null ? grossBudget : Math.min(grossBudget, netBudget);
  const rentToIncomeRatio = gross > 0 ? roundPercent((recommendedRent / gross) * 100) : undefined;
  const disposable =
    net == null
      ? undefined
      : roundMoney(net - debt - utilities - expenses - savings - recommendedRent, input.currency);
  const affordabilityCategory =
    rentToIncomeRatio == null
      ? undefined
      : rentToIncomeRatio <= 25
        ? ("Comfortable" as const)
        : rentToIncomeRatio <= 35
          ? ("Moderate" as const)
          : ("Stretched" as const);
  return {
    grossBudget,
    netBudget,
    maximumRent,
    recommendedRent: roundMoney(recommendedRent, input.currency),
    annualBudget: roundMoney(recommendedRent * 12, input.currency),
    rentToIncomeRatio,
    disposable,
    savingsTarget: roundMoney(savings, input.currency),
    affordabilityCategory,
    status:
      netBudget == null
        ? ("Gross-income estimate" as const)
        : netBudget < grossBudget
          ? ("Net-budget limited" as const)
          : ("Within selected target" as const),
  };
}

export type ComparisonInput = {
  name: string;
  address?: string | undefined;
  listingId?: string | undefined;
  sourceUrl?: string | undefined;
  purchasePrice?: number | undefined;
  monthlyRent?: number | undefined;
  bedrooms?: number | undefined;
  bathrooms?: number | undefined;
  squareFeet?: number | undefined;
  propertyType?: string | undefined;
  annualTaxes?: number | undefined;
  annualInsurance?: number | undefined;
  annualMaintenance?: number | undefined;
  annualHoa?: number | undefined;
  annualManagement?: number | undefined;
  appreciationPercent?: number | undefined;
  image?: string | undefined;
  downPayment?: number | undefined;
  currency: CurrencyCode;
};
export function calculateComparisonMetrics(
  property: ComparisonInput,
  interestPercent = 6.5,
  loanYears = 30,
) {
  const price = property.purchasePrice;
  const rent = property.monthlyRent;
  const requiredExpenses = [
    property.annualTaxes,
    property.annualInsurance,
    property.annualMaintenance,
    property.annualHoa,
    property.annualManagement,
  ];
  const expensesComplete = requiredExpenses.every(
    (value) => value != null && Number.isFinite(value) && value >= 0,
  );
  const annualExpenses = expensesComplete
    ? roundMoney(
        requiredExpenses.reduce<number>((sum, value) => sum + value!, 0),
        property.currency,
      )
    : undefined;
  const annualRent =
    rent != null && Number.isFinite(rent) && rent >= 0
      ? roundMoney(rent * 12, property.currency)
      : undefined;
  const validPrice = price != null && Number.isFinite(price) && price > 0 ? price : undefined;
  const down = property.downPayment;
  const loan =
    validPrice != null && down != null && Number.isFinite(down) && down >= 0 && down <= validPrice
      ? validPrice - down
      : undefined;
  const mortgage =
    loan == null
      ? undefined
      : monthlyPrincipalAndInterest(loan, interestPercent, loanYears).payment;
  const noi =
    annualRent != null && annualExpenses != null
      ? roundMoney(annualRent - annualExpenses, property.currency)
      : undefined;
  const annualCashFlow =
    noi != null && mortgage != null
      ? roundMoney(noi - mortgage * 12, property.currency)
      : undefined;
  const capRate =
    validPrice != null && noi != null ? roundPercent((noi / validPrice) * 100) : undefined;
  const annualizedInvestmentReturn =
    annualCashFlow != null && down != null && down > 0
      ? roundPercent(
          ((annualCashFlow +
            (property.appreciationPercent != null && validPrice != null
              ? (validPrice * property.appreciationPercent) / 100
              : 0)) /
            down) *
            100,
        )
      : undefined;
  return {
    annualRent,
    purchasePrice: validPrice,
    annualHoa:
      property.annualHoa != null && Number.isFinite(property.annualHoa) && property.annualHoa >= 0
        ? property.annualHoa
        : undefined,
    squareFeet:
      property.squareFeet != null && Number.isFinite(property.squareFeet) && property.squareFeet > 0
        ? property.squareFeet
        : undefined,
    annualTaxes:
      property.annualTaxes != null &&
      Number.isFinite(property.annualTaxes) &&
      property.annualTaxes >= 0
        ? property.annualTaxes
        : undefined,
    annualExpenses,
    grossYield:
      validPrice && annualRent != null ? roundPercent((annualRent / validPrice) * 100) : undefined,
    netYield:
      validPrice && annualRent != null && annualExpenses != null
        ? roundPercent(((annualRent - annualExpenses) / validPrice) * 100)
        : undefined,
    annualCashFlow,
    capRate,
    annualizedInvestmentReturn,
    pricePerSquareFoot:
      validPrice != null && property.squareFeet != null && property.squareFeet > 0
        ? roundMoney(validPrice / property.squareFeet, property.currency)
        : undefined,
    downPayment: down != null && down >= 0 ? roundMoney(down, property.currency) : undefined,
    estimatedMortgagePayment: mortgage,
  };
}

export type CashFlowInput = {
  monthlyRent: number;
  additionalMonthlyIncome?: number | undefined;
  annualRentIncreasePercent?: number | undefined;
  annualExpenseIncreasePercent?: number | undefined;
  monthlyMortgage: number;
  annualTaxes?: number | undefined;
  annualInsurance?: number | undefined;
  annualMaintenance?: number | undefined;
  monthlyManagement?: number | undefined;
  monthlyHoa?: number | undefined;
  monthlyUtilities?: number | undefined;
  vacancyAllowance?: number | undefined;
  vacancyRatePercent?: number | undefined;
  otherMonthlyExpenses?: number | undefined;
  purchasePrice: number;
  downPayment: number;
  closingCosts?: number | undefined;
  renovationCosts?: number | undefined;
  currency?: CurrencyCode;
};
export function calculateInvestmentCashFlow(input: CashFlowInput) {
  const rent = amount(input.monthlyRent, "Monthly rent", { allowZero: true });
  const additional = amount(input.additionalMonthlyIncome ?? 0, "Additional monthly income", {
    allowZero: true,
  });
  const growth = percent(input.annualRentIncreasePercent ?? 0, "Annual rent increase", 0, 100);
  const expenseGrowth = percent(
    input.annualExpenseIncreasePercent ?? 0,
    "Annual expense increase",
    0,
    100,
  );
  const mortgage = amount(input.monthlyMortgage, "Mortgage payment", { allowZero: true });
  const vacancyPercent = percent(input.vacancyRatePercent ?? 0, "Vacancy rate");
  const vacancyAllowance = amount(
    input.vacancyAllowance ?? 0,
    "Additional monthly vacancy allowance",
    { allowZero: true },
  );
  const vacancy = roundMoney(rent * vacancyPercent + vacancyAllowance, input.currency);
  const operatingExpenses = roundMoney(
    amount(input.annualTaxes ?? 0, "Annual property taxes", { allowZero: true }) / 12 +
      amount(input.annualInsurance ?? 0, "Annual insurance", { allowZero: true }) / 12 +
      amount(input.annualMaintenance ?? 0, "Annual maintenance", { allowZero: true }) / 12 +
      amount(input.monthlyManagement ?? 0, "Monthly management", { allowZero: true }) +
      amount(input.monthlyHoa ?? 0, "Monthly HOA fees", { allowZero: true }) +
      amount(input.monthlyUtilities ?? 0, "Monthly utilities", { allowZero: true }) +
      amount(input.otherMonthlyExpenses ?? 0, "Other monthly expenses", { allowZero: true }),
    input.currency,
  );
  const grossIncome = roundMoney(rent + additional, input.currency);
  const effectiveGrossIncome = roundMoney(grossIncome - vacancy, input.currency);
  const noi = roundMoney(effectiveGrossIncome - operatingExpenses, input.currency);
  const monthlyCashFlow = roundMoney(noi - mortgage, input.currency);
  const annualCashFlow = roundMoney(monthlyCashFlow * 12, input.currency);
  const purchasePrice = amount(input.purchasePrice, "Purchase price");
  const downPayment = amount(input.downPayment, "Down payment", { allowZero: true });
  if (downPayment > purchasePrice) throw new Error("Down payment cannot exceed purchase price.");
  const investment = roundMoney(
    downPayment +
      amount(input.closingCosts ?? 0, "Closing costs", { allowZero: true }) +
      amount(input.renovationCosts ?? 0, "Renovation costs", { allowZero: true }),
    input.currency,
  );
  const cashOnCashReturn =
    investment > 0 ? roundPercent((annualCashFlow / investment) * 100) : undefined;
  const breakEvenOccupancy =
    rent > 0
      ? roundPercent(Math.max(0, ((operatingExpenses + mortgage - additional) / rent) * 100))
      : undefined;
  const debtServiceCoverageRatio =
    mortgage > 0 ? Math.round((noi / mortgage + Number.EPSILON) * 100) / 100 : undefined;
  const capRate = purchasePrice > 0 ? roundPercent(((noi * 12) / purchasePrice) * 100) : undefined;
  const totalMonthlyOutflow = roundMoney(operatingExpenses + vacancy + mortgage, input.currency);
  const vacancyLoss = vacancy;
  const expenseGrowthFactor = 1 + expenseGrowth;
  const projection = Array.from({ length: 10 }, (_, index) => {
    const factor = (1 + growth) ** index;
    const annualRent = roundMoney(rent * factor * 12, input.currency);
    const annualAdditional = roundMoney(additional * 12 * factor, input.currency);
    const annualVacancy = roundMoney(
      (rent * factor * vacancyPercent + vacancyAllowance) * 12,
      input.currency,
    );
    const annualOperating = roundMoney(
      operatingExpenses * expenseGrowthFactor ** index * 12,
      input.currency,
    );
    const yearNoi = roundMoney(
      annualRent + annualAdditional - annualVacancy - annualOperating,
      input.currency,
    );
    return {
      year: index + 1,
      rent: annualRent,
      grossIncome: roundMoney(annualRent + annualAdditional, input.currency),
      effectiveGrossIncome: roundMoney(
        annualRent + annualAdditional - annualVacancy,
        input.currency,
      ),
      operatingExpenses: annualOperating,
      vacancy: annualVacancy,
      mortgage: roundMoney(mortgage * 12, input.currency),
      noi: yearNoi,
      cashFlow: roundMoney(yearNoi - mortgage * 12, input.currency),
    };
  });
  return {
    grossIncome,
    potentialGrossIncome: grossIncome,
    vacancyLoss,
    effectiveGrossIncome,
    vacancyAllowance: roundMoney(vacancy, input.currency),
    operatingExpenses,
    noi,
    mortgagePayment: roundMoney(mortgage, input.currency),
    totalMonthlyOutflow,
    monthlyCashFlow,
    annualCashFlow,
    initialCashInvestment: investment,
    cashOnCashReturn,
    debtServiceCoverageRatio,
    breakEvenOccupancy,
    capRate,
    projection,
  };
}
