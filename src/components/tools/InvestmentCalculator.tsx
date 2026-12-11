import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Calculator, Check, Copy, Download, Home, RotateCcw } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/common/Button";
import { SavedScenarios } from "@/components/tools/SavedScenarios";
import {
  calculateInvestmentCashFlow,
  calculateMortgage,
  calculatePropertyRoi,
  calculateRentalAffordability,
  calculateRentalYield,
  formatMoney,
  formatPercent,
  supportedCurrencies,
  type CurrencyCode,
} from "@/lib/investment-calculators";

export type CalculatorId =
  | "rental-yield-calculator"
  | "property-roi-calculator"
  | "mortgage-calculator"
  | "rental-affordability-calculator"
  | "investment-cash-flow-calculator";
type CalculatorInfo = {
  path: string;
  title: string;
  shortTitle: string;
  description: string;
  intro: string;
  icon: typeof Calculator;
  formula: string;
  example: string;
  faqs: Array<{ q: string; a: string }>;
};
export const calculatorInfo: Record<CalculatorId, CalculatorInfo> = {
  "rental-yield-calculator": {
    path: "/tools/rental-yield-calculator",
    title: "Rental Yield Calculator",
    shortTitle: "Rental yield",
    description:
      "Estimate gross and net rental yield from rent, purchase price, and annual operating expenses.",
    intro:
      "Compare the annual rent a property may generate with its purchase price and operating costs. Enter your own assumptions; results are estimates, not a property valuation.",
    icon: Calculator,
    formula:
      "Gross yield = annual rent ÷ purchase price. Net yield = (annual rent − vacancy loss − operating expenses) ÷ (purchase price + closing costs).",
    example:
      "At a $300,000 purchase price and $2,200 monthly rent, annual rent is $26,400 and gross yield is 8.8% before expenses.",
    faqs: [
      {
        q: "What is gross rental yield?",
        a: "Gross yield compares annual rent with the purchase price before taxes, maintenance, insurance, and other costs.",
      },
      {
        q: "What does net yield include?",
        a: "Net yield subtracts vacancy loss and the operating expenses entered above and includes closing costs in the investment cost denominator. It excludes mortgage payments and income tax.",
      },
    ],
  },
  "property-roi-calculator": {
    path: "/tools/property-roi-calculator",
    title: "Property ROI Calculator",
    shortTitle: "Property ROI",
    description:
      "Estimate rental profit, appreciation, selling proceeds, and return on cash invested.",
    intro:
      "Model a holding period with your own rent, expense, appreciation, and sale-cost assumptions. Appreciation is an estimate and is not realized profit until a sale closes.",
    icon: Home,
    formula:
      "Estimated total return = rental cash flow after operating and mortgage payments + net sale proceeds after sale costs and remaining mortgage − initial cash investment.",
    example:
      "A $300,000 purchase appreciating 3% annually for five years has an estimated future value near $347,782, before selling costs and debt payoff.",
    faqs: [
      {
        q: "Does this include mortgage payments?",
        a: "Yes. Enter annual mortgage debt service and the expected remaining mortgage balance at sale. The model deducts payments from rental cash flow and the remaining balance from sale proceeds.",
      },
      {
        q: "Is appreciation guaranteed?",
        a: "No. The appreciation input is only a scenario assumption. Actual values can rise or fall.",
      },
    ],
  },
  "mortgage-calculator": {
    path: "/tools/mortgage-calculator",
    title: "Mortgage Calculator",
    shortTitle: "Mortgage",
    description: "Estimate a monthly mortgage payment, interest, taxes, insurance, HOA, and PMI.",
    intro:
      "Estimate principal and interest, then add taxes, home insurance, HOA dues, and optional PMI to see a broader monthly housing payment.",
    icon: Home,
    formula:
      "Monthly principal and interest uses the fixed-rate amortization formula. At 0% interest, principal is divided evenly over the payment term.",
    example:
      "A $240,000 loan at 6.5% for 30 years has principal and interest of about $1,517 per month, before taxes and insurance.",
    faqs: [
      {
        q: "Does the estimate include taxes and insurance?",
        a: "Yes, when you enter them. Annual tax and insurance values are divided by 12 and added to the principal-and-interest payment.",
      },
      {
        q: "What is PMI?",
        a: "Private mortgage insurance may apply to some conventional loans. Enter a monthly estimate if relevant; actual lender terms vary.",
      },
    ],
  },
  "rental-affordability-calculator": {
    path: "/tools/rental-affordability-calculator",
    title: "Rental Affordability Calculator",
    shortTitle: "Rental affordability",
    description:
      "Estimate a rent budget from gross income, take-home pay, debt, and monthly expenses.",
    intro:
      "Set a rent-to-income target and, optionally, include take-home income, debt payments, and other expenses for a more conservative estimate.",
    icon: Home,
    formula:
      "Gross budget = gross monthly income × selected ratio. Net budget = take-home income − debt payments − other expenses. The recommended amount is the lower estimate when both are available.",
    example:
      "At $6,000 gross monthly income and a 30% target, the gross-income estimate is $1,800 per month before the net-budget check.",
    faqs: [
      {
        q: "What rent-to-income percentage should I use?",
        a: "Choose a percentage that fits your budget and local costs. The common rules of thumb are not suitable for every household.",
      },
      {
        q: "Does this guarantee rental approval?",
        a: "No. This is a personal budgeting estimate and does not predict or guarantee a landlord’s decision.",
      },
    ],
  },
  "investment-cash-flow-calculator": {
    path: "/tools/investment-cash-flow-calculator",
    title: "Investment Cash Flow Calculator",
    shortTitle: "Investment cash flow",
    description:
      "Estimate effective income, operating expenses, NOI, mortgage cash flow, and cash-on-cash return.",
    intro:
      "Separate property operating performance from financing costs. Mortgage payments are deducted after net operating income, so they are not counted twice as an operating expense.",
    icon: Calculator,
    formula:
      "NOI = rent and other income − vacancy allowance − operating expenses. Cash flow = NOI − monthly mortgage payment.",
    example:
      "If effective monthly income is $2,000, operating costs are $500, and the mortgage is $1,100, estimated monthly cash flow is $400.",
    faqs: [
      {
        q: "What is net operating income?",
        a: "NOI is property income after vacancy and operating costs, before debt service, income tax, depreciation, and capital expenses not entered.",
      },
      {
        q: "What is break-even occupancy?",
        a: "It estimates the share of scheduled rent needed to cover operating costs and mortgage payments, after additional income.",
      },
    ],
  },
};

type Values = Record<string, string>;
const defaults: Record<CalculatorId, Values> = {
  "rental-yield-calculator": {
    purchasePrice: "300000",
    monthlyRent: "2200",
    annualTaxes: "3600",
    annualInsurance: "1500",
    annualMaintenance: "1800",
    annualManagement: "1800",
    otherAnnualExpenses: "600",
    vacancyRatePercent: "5",
    closingCosts: "9000",
  },
  "property-roi-calculator": {
    purchasePrice: "300000",
    downPayment: "60000",
    closingCosts: "9000",
    renovationCosts: "5000",
    monthlyRent: "2200",
    annualOperatingExpenses: "9000",
    annualDebtService: "18000",
    annualAppreciationPercent: "3",
    holdingYears: "5",
    expectedSellingPrice: "",
    outstandingMortgageBalanceAtSale: "190000",
    sellingCosts: "20000",
  },
  "mortgage-calculator": {
    propertyPrice: "300000",
    downPaymentMethod: "percent",
    downPaymentPercent: "20",
    annualInterestPercent: "6.5",
    years: "30",
    annualPropertyTax: "3600",
    annualInsurance: "1500",
    monthlyHoa: "100",
    monthlyPmi: "0",
    extraMonthlyPayment: "0",
  },
  "rental-affordability-calculator": {
    monthlyGrossIncome: "6000",
    monthlyNetIncome: "4600",
    existingDebtPayments: "450",
    utilities: "250",
    otherExpenses: "700",
    desiredSavingsPercent: "15",
    rentToIncomePercent: "30",
  },
  "investment-cash-flow-calculator": {
    monthlyRent: "2200",
    additionalMonthlyIncome: "0",
    annualRentIncreasePercent: "3",
    annualExpenseIncreasePercent: "3",
    monthlyMortgage: "",
    loanInterestPercent: "6.5",
    loanTermYears: "30",
    annualTaxes: "3600",
    annualInsurance: "1500",
    annualMaintenance: "1800",
    monthlyManagement: "180",
    monthlyHoa: "100",
    monthlyUtilities: "0",
    vacancyRatePercent: "5",
    vacancyAllowance: "0",
    otherMonthlyExpenses: "0",
    purchasePrice: "300000",
    downPayment: "60000",
    closingCosts: "9000",
    renovationCosts: "0",
  },
};
const parse = (value: string) => (value.trim() === "" ? undefined : Number(value));
const colors = ["#b08b43", "#132336", "#5f7891", "#b8c5d1"];

function NumberInput({
  label,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  step = "0.01",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string | undefined;
  suffix?: string | undefined;
  min?: number;
  step?: string;
}) {
  return (
    <label className="block text-sm font-medium text-foreground">
      <span className="mb-1.5 block">{label}</span>
      <span className="flex min-h-11 items-center rounded-xl border border-border bg-background px-3 focus-within:ring-2 focus-within:ring-primary/30">
        {prefix ? <span className="mr-2 text-muted-foreground">{prefix}</span> : null}
        <input
          className="w-full bg-transparent py-2 outline-none"
          type="number"
          inputMode="decimal"
          min={min}
          max={1_000_000_000_000}
          step={step}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {suffix ? <span className="ml-2 text-muted-foreground">{suffix}</span> : null}
      </span>
    </label>
  );
}
function CurrencyInput({
  value,
  onChange,
}: {
  value: CurrencyCode;
  onChange: (value: CurrencyCode) => void;
}) {
  return (
    <label className="block text-sm font-medium text-foreground">
      <span className="mb-1.5 block">Currency</span>
      <select
        className="min-h-11 w-full rounded-xl border border-border bg-background px-3"
        value={value}
        onChange={(event) => onChange(event.target.value as CurrencyCode)}
      >
        {supportedCurrencies.map((currency) => (
          <option key={currency}>{currency}</option>
        ))}
      </select>
    </label>
  );
}
function ResultCard({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string | undefined;
}) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">{value}</p>
      {note ? <p className="mt-1 text-xs text-muted-foreground">{note}</p> : null}
    </div>
  );
}
function ResultsGrid({ rows }: { rows: Array<[string, string, string?]> }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {rows.map(([label, value, note]) => (
        <ResultCard key={label} label={label} value={value} note={note} />
      ))}
    </div>
  );
}
function ChartPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-background p-5">
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-4 h-64">{children}</div>
    </section>
  );
}
function AffordabilityIndicator({
  category,
  ratio,
}: {
  category: string;
  ratio?: number | undefined;
}) {
  const width = Math.max(0, Math.min(100, ratio ?? 0));
  const tone =
    category === "Comfortable"
      ? "bg-emerald-500"
      : category === "Moderate"
        ? "bg-amber-500"
        : "bg-rose-500";
  return (
    <section
      className="mb-6 rounded-2xl border border-border bg-card p-5"
      aria-label="Affordability indicator"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-semibold">Rent budget indicator</h2>
        <span className="rounded-full bg-muted px-3 py-1 text-sm font-semibold">{category}</span>
      </div>
      <div
        role="meter"
        aria-label="Recommended rent as a share of gross income"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(width)}
        className="mt-4 h-3 overflow-hidden rounded-full bg-muted"
      >
        <div className={`h-full ${tone} transition-[width]`} style={{ width: `${width}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>0%</span>
        <span>25% comfortable</span>
        <span>35%+ stretched</span>
        <span>100%</span>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        The recommendation uses the selected gross-income ratio and, when take-home income is
        entered, caps rent at income remaining after debt, utilities, other expenses, and the
        savings target.
      </p>
    </section>
  );
}

export function InvestmentCalculator({ calculatorId }: { calculatorId: CalculatorId }) {
  const info = calculatorInfo[calculatorId];
  const [values, setValues] = useState<Values>(defaults[calculatorId]);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [scenarioRevision, setScenarioRevision] = useState(0);
  useEffect(() => {
    try {
      const saved = new URLSearchParams(window.location.search).get("calc");
      if (!saved) return;
      const parsed = JSON.parse(decodeURIComponent(escape(atob(saved)))) as {
        values?: Values;
        currency?: CurrencyCode;
      };
      if (parsed.values && typeof parsed.values === "object")
        setValues((current) => ({ ...current, ...parsed.values }));
      if (parsed.currency && supportedCurrencies.includes(parsed.currency))
        setCurrency(parsed.currency);
    } catch {
      setError("Shared inputs could not be loaded. The example inputs are shown instead.");
    }
  }, [calculatorId]);
  const set = (key: string, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  };
  const n = (key: string) => parse(values[key] ?? "");
  const result = useMemo(() => {
    try {
      if (calculatorId === "rental-yield-calculator")
        return {
          value: calculateRentalYield({
            purchasePrice: n("purchasePrice")!,
            monthlyRent: n("monthlyRent")!,
            annualTaxes: n("annualTaxes"),
            annualInsurance: n("annualInsurance"),
            annualMaintenance: n("annualMaintenance"),
            annualManagement: n("annualManagement"),
            otherAnnualExpenses: n("otherAnnualExpenses"),
            vacancyRatePercent: n("vacancyRatePercent"),
            closingCosts: n("closingCosts"),
            currency,
          }),
        };
      if (calculatorId === "property-roi-calculator")
        return {
          value: calculatePropertyRoi({
            purchasePrice: n("purchasePrice")!,
            downPayment: n("downPayment")!,
            closingCosts: n("closingCosts"),
            renovationCosts: n("renovationCosts"),
            monthlyRent: n("monthlyRent")!,
            annualOperatingExpenses: n("annualOperatingExpenses"),
            annualDebtService: n("annualDebtService"),
            annualAppreciationPercent: n("annualAppreciationPercent")!,
            holdingYears: n("holdingYears")!,
            expectedSellingPrice: n("expectedSellingPrice"),
            outstandingMortgageBalanceAtSale: n("outstandingMortgageBalanceAtSale"),
            sellingCosts: n("sellingCosts"),
            currency,
          }),
        };
      if (calculatorId === "mortgage-calculator")
        return {
          value: calculateMortgage({
            propertyPrice: n("propertyPrice")!,
            ...(values["downPaymentMethod"] === "amount"
              ? { downPaymentAmount: n("downPaymentAmount")! }
              : { downPaymentPercent: n("downPaymentPercent")! }),
            annualInterestPercent: n("annualInterestPercent")!,
            years: Number(values["years"]) as 10 | 15 | 20 | 25 | 30,
            annualPropertyTax: n("annualPropertyTax"),
            annualInsurance: n("annualInsurance"),
            monthlyHoa: n("monthlyHoa"),
            monthlyPmi: n("monthlyPmi"),
            extraMonthlyPayment: n("extraMonthlyPayment"),
            currency,
          }),
        };
      if (calculatorId === "rental-affordability-calculator")
        return {
          value: calculateRentalAffordability({
            monthlyGrossIncome: n("monthlyGrossIncome")!,
            monthlyNetIncome: n("monthlyNetIncome"),
            existingDebtPayments: n("existingDebtPayments"),
            utilities: n("utilities"),
            otherExpenses: n("otherExpenses"),
            desiredSavingsPercent: n("desiredSavingsPercent"),
            rentToIncomePercent: n("rentToIncomePercent")!,
            currency,
          }),
        };
      const calculatedLoan = calculateMortgage({
        propertyPrice: n("purchasePrice")!,
        downPaymentAmount: n("downPayment")!,
        annualInterestPercent: n("loanInterestPercent")!,
        years: Number(values["loanTermYears"]) as 10 | 15 | 20 | 25 | 30,
        currency,
      });
      return {
        value: calculateInvestmentCashFlow({
          monthlyRent: n("monthlyRent")!,
          additionalMonthlyIncome: n("additionalMonthlyIncome"),
          annualRentIncreasePercent: n("annualRentIncreasePercent"),
          annualExpenseIncreasePercent: n("annualExpenseIncreasePercent"),
          monthlyMortgage: n("monthlyMortgage") ?? calculatedLoan.principalAndInterest,
          annualTaxes: n("annualTaxes"),
          annualInsurance: n("annualInsurance"),
          annualMaintenance: n("annualMaintenance"),
          monthlyManagement: n("monthlyManagement"),
          monthlyHoa: n("monthlyHoa"),
          monthlyUtilities: n("monthlyUtilities"),
          vacancyRatePercent: n("vacancyRatePercent"),
          vacancyAllowance: n("vacancyAllowance"),
          otherMonthlyExpenses: n("otherMonthlyExpenses"),
          purchasePrice: n("purchasePrice")!,
          downPayment: n("downPayment")!,
          closingCosts: n("closingCosts"),
          renovationCosts: n("renovationCosts"),
          currency,
        }),
      };
    } catch (failure) {
      return { error: failure instanceof Error ? failure.message : "Check the calculator inputs." };
    }
    // Values and currency are the calculator's complete calculation inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculatorId, values, currency]);
  const money = (value: number | undefined) => formatMoney(value, currency);
  const rows = useMemo(() => {
    if (!result.value) return [];
    const v = result.value as Record<string, unknown>;
    if (calculatorId === "rental-yield-calculator")
      return [
        ["Annual gross rental income", money(v["annualRent"] as number)],
        ["Vacancy loss", money(v["vacancyLoss"] as number)],
        ["Annual operating expenses", money(v["annualExpenses"] as number)],
        ["Net operating income", money(v["netOperatingIncome"] as number)],
        ["Gross rental yield", formatPercent(v["grossYield"] as number)],
        ["Net rental yield", formatPercent(v["netYield"] as number)],
        ["Monthly net rental income", money(v["monthlyNetRentalIncome"] as number)],
        ["Annual cash flow before financing", money(v["annualCashFlow"] as number)],
      ] as Array<[string, string]>;
    if (calculatorId === "property-roi-calculator")
      return [
        ["Initial cash investment", money(v["initialCashInvestment"] as number)],
        ["Total property and improvement cost", money(v["totalInvestmentCost"] as number)],
        ["Total rent collected", money(v["totalRentalIncome"] as number)],
        ["Total operating and mortgage expenses", money(v["totalExpenses"] as number)],
        ["Rental cash flow after expenses", money(v["totalRentalProfit"] as number)],
        [
          "Estimated property appreciation",
          money(v["appreciation"] as number),
          "Scenario estimate; values can fall",
        ],
        ["Estimated capital gain", money(v["capitalGain"] as number), "Before tax"],
        ["Expected selling price", money(v["expectedSellingPrice"] as number)],
        ["Outstanding mortgage at sale", money(v["outstandingMortgageBalanceAtSale"] as number)],
        ["Estimated net sale proceeds", money(v["estimatedSellingProceeds"] as number)],
        ["Total investment return", money(v["totalInvestmentReturn"] as number)],
        ["ROI", formatPercent(v["roiPercent"] as number)],
        ["Annual cash-on-cash return", formatPercent(v["cashOnCashRoi"] as number)],
        ["Annualized ROI", formatPercent(v["annualizedReturn"] as number)],
      ] as Array<[string, string, string?]>;
    if (calculatorId === "mortgage-calculator")
      return [
        ["Monthly principal & interest", money(v["principalAndInterest"] as number)],
        ["Extra monthly principal", money(v["extraMonthlyPayment"] as number)],
        ["Monthly property taxes", money(v["monthlyTaxes"] as number)],
        ["Monthly insurance", money(v["monthlyInsurance"] as number)],
        ["Monthly HOA", money(v["monthlyHoa"] as number)],
        ["Monthly PMI", money(v["monthlyPmi"] as number)],
        ["Total estimated monthly payment", money(v["totalMonthlyPayment"] as number)],
        ["Total interest paid", money(v["totalInterest"] as number)],
        ["Total loan repayment", money(v["totalRepayment"] as number)],
        [
          "Estimated payoff time",
          `${Math.floor(Number(v["payoffMonths"]) / 12)} years ${Number(v["payoffMonths"]) % 12} months`,
        ],
        ["Time saved", `${v["monthsSaved"]} months`],
        ["Interest saved", money(v["interestSaved"] as number)],
      ] as Array<[string, string]>;
    if (calculatorId === "rental-affordability-calculator")
      return [
        ["Recommended monthly rent", money(v["recommendedRent"] as number)],
        ["Maximum affordable rent", money(v["maximumRent"] as number)],
        ["Estimated annual rental budget", money(v["annualBudget"] as number)],
        ["Gross-income budget", money(v["grossBudget"] as number)],
        ["Rent-to-income ratio", formatPercent(v["rentToIncomeRatio"] as number)],
        [
          "Remaining disposable income",
          v["disposable"] == null ? "Not available" : money(v["disposable"] as number),
        ],
        ["Affordability category", String(v["affordabilityCategory"] ?? "Unavailable")],
        ["Savings protected each month", money(v["savingsTarget"] as number)],
      ] as Array<[string, string]>;
    return [
      ["Potential gross monthly income", money(v["potentialGrossIncome"] as number)],
      ["Vacancy loss", money(v["vacancyLoss"] as number)],
      ["Effective gross income", money(v["effectiveGrossIncome"] as number)],
      ["Loan amount", money(n("purchasePrice")! - n("downPayment")!)],
      ["Monthly operating expenses", money(v["operatingExpenses"] as number)],
      ["Monthly net operating income", money(v["noi"] as number)],
      ["Monthly mortgage payment", money(v["mortgagePayment"] as number)],
      ["Monthly cash flow", money(v["monthlyCashFlow"] as number)],
      ["Annual cash flow", money(v["annualCashFlow"] as number)],
      ["Cash-on-cash return", formatPercent(v["cashOnCashReturn"] as number)],
      [
        "Debt service coverage ratio",
        v["debtServiceCoverageRatio"] == null
          ? "No mortgage entered"
          : `${v["debtServiceCoverageRatio"]}×`,
      ],
      ["Break-even occupancy", formatPercent(v["breakEvenOccupancy"] as number)],
      ["Cap rate", formatPercent(v["capRate"] as number)],
    ] as Array<[string, string]>;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, calculatorId, currency]);
  const calculatorJsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: info.title,
      description: info.description,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      mainEntity: {
        "@type": "FAQPage",
        mainEntity: info.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    }),
    [info],
  );
  async function copySummary() {
    const text = `${info.title}\n${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}\nEstimate only; results depend on the assumptions entered.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(
        "Clipboard access is unavailable in this browser. You can still print or save the report as a PDF.",
      );
    }
  }
  async function shareInputs() {
    const url = new URL(window.location.href);
    url.searchParams.set(
      "calc",
      btoa(unescape(encodeURIComponent(JSON.stringify({ values, currency })))),
    );
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(
        "Clipboard access is unavailable in this browser. Copy the URL from the address bar to share.",
      );
    }
  }
  function field(key: string, label: string, options: { min?: number; percent?: boolean } = {}) {
    return (
      <NumberInput
        key={key}
        label={label}
        value={values[key] ?? ""}
        onChange={(value) => set(key, value)}
        prefix={options.percent ? undefined : currency}
        suffix={options.percent ? "%" : undefined}
        min={options.min ?? (options.percent ? -100 : 0)}
        step={options.percent ? "0.1" : "0.01"}
      />
    );
  }
  const fields: Array<[string, string]> =
    calculatorId === "rental-yield-calculator"
      ? [
          ["purchasePrice", "Property purchase price"],
          ["monthlyRent", "Monthly rental income"],
          ["annualTaxes", "Annual property taxes"],
          ["annualInsurance", "Annual insurance"],
          ["annualMaintenance", "Annual maintenance"],
          ["annualManagement", "Annual property management"],
          ["otherAnnualExpenses", "Other annual expenses"],
          ["vacancyRatePercent", "Vacancy rate %"],
          ["closingCosts", "Closing costs"],
        ]
      : calculatorId === "property-roi-calculator"
        ? [
            ["purchasePrice", "Property purchase price"],
            ["downPayment", "Down payment"],
            ["closingCosts", "Closing costs"],
            ["renovationCosts", "Renovation costs"],
            ["monthlyRent", "Monthly rental income"],
            ["annualOperatingExpenses", "Annual operating expenses"],
            ["annualDebtService", "Annual mortgage payments"],
            ["annualAppreciationPercent", "Annual appreciation assumption %"],
            ["expectedSellingPrice", "Expected selling price (optional override)"],
            ["holdingYears", "Holding period (years)"],
            ["sellingCosts", "Selling costs"],
            ["outstandingMortgageBalanceAtSale", "Outstanding mortgage balance at sale"],
          ]
        : calculatorId === "mortgage-calculator"
          ? [
              ["propertyPrice", "Property price"],
              ["annualInterestPercent", "Annual interest rate %"],
              ["annualPropertyTax", "Annual property tax"],
              ["annualInsurance", "Annual home insurance"],
              ["monthlyHoa", "Monthly HOA fees"],
              ["monthlyPmi", "Monthly PMI"],
              ["extraMonthlyPayment", "Extra monthly principal payment"],
            ]
          : calculatorId === "rental-affordability-calculator"
            ? [
                ["monthlyGrossIncome", "Monthly gross income"],
                ["monthlyNetIncome", "Monthly take-home income (optional)"],
                ["existingDebtPayments", "Existing monthly debt payments"],
                ["utilities", "Monthly utilities"],
                ["otherExpenses", "Other monthly expenses"],
                ["desiredSavingsPercent", "Desired savings %"],
                ["rentToIncomePercent", "Preferred rent-to-income ratio %"],
              ]
            : [
                ["monthlyRent", "Monthly rental income"],
                ["additionalMonthlyIncome", "Additional monthly income"],
                ["annualRentIncreasePercent", "Annual rent increase %"],
                ["annualExpenseIncreasePercent", "Annual expense increase %"],
                ["loanInterestPercent", "Annual mortgage interest rate %"],
                ["monthlyMortgage", "Monthly mortgage payment override (optional)"],
                ["annualTaxes", "Annual property taxes"],
                ["annualInsurance", "Annual insurance"],
                ["annualMaintenance", "Annual maintenance"],
                ["monthlyManagement", "Monthly property management"],
                ["monthlyHoa", "Monthly HOA fees"],
                ["monthlyUtilities", "Monthly utilities"],
                ["vacancyRatePercent", "Vacancy rate %"],
                ["vacancyAllowance", "Additional monthly vacancy allowance"],
                ["otherMonthlyExpenses", "Other monthly expenses"],
                ["purchasePrice", "Property purchase price"],
                ["downPayment", "Down payment"],
                ["closingCosts", "Closing costs"],
                ["renovationCosts", "Initial renovations"],
              ];
  return (
    <PageShell title={info.title} description={info.intro}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(calculatorJsonLd).replaceAll("<", "\\u003c"),
        }}
      />
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground">
        <Link to="/">Home</Link> <span aria-hidden="true">/</span>{" "}
        <Link to="/tools">Tools & Calculators</Link> <span aria-hidden="true">/</span>{" "}
        <span aria-current="page">{info.shortTitle}</span>
      </nav>
      <div className="mb-7 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(380px,.95fr)]">
        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-primary-light">
                Free investment tool
              </p>
              <h2 className="mt-2 text-xl font-semibold">Your assumptions</h2>
            </div>
            <CurrencyInput value={currency} onChange={setCurrency} />
          </div>
          {calculatorId === "mortgage-calculator" ? (
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                <span className="mb-1.5 block">Down payment input</span>
                <select
                  className="min-h-11 w-full rounded-xl border border-border bg-background px-3"
                  value={values["downPaymentMethod"]}
                  onChange={(event) => set("downPaymentMethod", event.target.value)}
                >
                  <option value="percent">Percentage of price</option>
                  <option value="amount">Fixed amount</option>
                </select>
              </label>
              {field(
                values["downPaymentMethod"] === "amount"
                  ? "downPaymentAmount"
                  : "downPaymentPercent",
                values["downPaymentMethod"] === "amount"
                  ? "Down payment amount"
                  : "Down payment percentage",
                { percent: values["downPaymentMethod"] !== "amount" },
              )}
            </div>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(([key, label]) =>
              field(key, label, {
                percent: key.toLowerCase().includes("percent"),
                min: key === "annualAppreciationPercent" ? -100 : 0,
              }),
            )}
            {calculatorId === "mortgage-calculator" ||
            calculatorId === "investment-cash-flow-calculator" ? (
              <label className="block text-sm font-medium">
                <span className="mb-1.5 block">Loan duration</span>
                <select
                  className="min-h-11 w-full rounded-xl border border-border bg-background px-3"
                  value={
                    calculatorId === "mortgage-calculator"
                      ? values["years"]
                      : values["loanTermYears"]
                  }
                  onChange={(event) =>
                    set(
                      calculatorId === "mortgage-calculator" ? "years" : "loanTermYears",
                      event.target.value,
                    )
                  }
                >
                  {[10, 15, 20, 25, 30].map((years) => (
                    <option key={years}>{years}</option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
          <div className="calculator-print-hide mt-5 flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setValues(defaults[calculatorId]);
                setCurrency("USD");
                setError("");
                setScenarioRevision((value) => value + 1);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Reset example
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              <Download className="h-4 w-4" />
              Print / save as PDF
            </Button>
            <Button variant="outline" onClick={() => void copySummary()}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy results"}
            </Button>
            <Button variant="outline" onClick={() => void shareInputs()}>
              <Copy className="h-4 w-4" />
              Copy share link
            </Button>
          </div>
          <SavedScenarios
            key={`${calculatorId}-${scenarioRevision}`}
            calculatorType={calculatorId}
            inputs={{ values }}
            currency={currency}
            onRestore={(inputs, restoredCurrency) => {
              const restored = inputs["values"];
              if (restored && typeof restored === "object" && !Array.isArray(restored))
                setValues({ ...defaults[calculatorId], ...(restored as Values) });
              setCurrency(restoredCurrency);
            }}
          />
        </section>
        <section className="rounded-3xl bg-[#102033] p-5 text-white shadow-sm sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#dfc47f]">
            Your estimate
          </p>
          <h2 className="mt-2 text-xl font-semibold">Results update as you type</h2>
          {result.error ? (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-rose-300/40 bg-rose-400/10 p-4 text-sm text-rose-100"
            >
              {result.error}
            </p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {rows.map(([label, value, note]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/[.06] p-4">
                  <p className="text-xs text-slate-300">{label}</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
                  {note ? (
                    <p className="mt-1 text-[11px] leading-4 text-slate-300">{note}</p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
          <p className="mt-5 text-xs leading-5 text-slate-300">
            Planning estimate only. Confirm property details, taxes, financing terms, and local
            costs independently.
          </p>
        </section>
      </div>
      {calculatorId === "rental-affordability-calculator" && result.value ? (
        <AffordabilityIndicator
          category={String(
            (result.value as { affordabilityCategory?: string }).affordabilityCategory ??
              "Unavailable",
          )}
          ratio={(result.value as { rentToIncomeRatio?: number }).rentToIncomeRatio}
        />
      ) : null}
      <p className="mb-6 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        These calculations are estimates for informational purposes only and do not constitute
        financial, mortgage, tax, or investment advice.
      </p>
      {!result.error ? (
        <CalculatorCharts
          calculatorId={calculatorId}
          value={result.value as Record<string, unknown>}
          currency={currency}
        />
      ) : null}
      {calculatorId === "mortgage-calculator" && result.value ? (
        <AmortizationTable
          schedule={
            (
              result.value as {
                schedule: Array<{
                  paymentNumber: number;
                  principal: number;
                  interest: number;
                  balance: number;
                }>;
              }
            ).schedule
          }
          currency={currency}
        />
      ) : null}
      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        <article className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">How this estimate is calculated</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{info.formula}</p>
          <p className="mt-3 rounded-xl bg-background p-4 text-sm leading-6">
            <strong>Example:</strong> {info.example}
          </p>
        </article>
        <article className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Frequently asked questions</h2>
          <div className="mt-3 space-y-4">
            {info.faqs.map((faq) => (
              <div key={faq.q}>
                <h3 className="font-medium">{faq.q}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
      <section className="mt-8 rounded-2xl bg-[#102033] p-6 text-white sm:flex sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#dfc47f]">
            Explore properties
          </p>
          <h2 className="mt-2 text-xl font-semibold">Put your assumptions beside real listings</h2>
          <p className="mt-2 text-sm text-slate-300">
            Browse connected inventory and verify details with the listing source.
          </p>
        </div>
        <Link
          to="/us-properties"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#dfc47f] px-5 font-semibold text-[#102033] sm:mt-0"
        >
          Browse properties <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
      <RelatedTools current={calculatorId} />
    </PageShell>
  );
}

function CalculatorCharts({
  calculatorId,
  value,
  currency,
}: {
  calculatorId: CalculatorId;
  value: Record<string, unknown>;
  currency: CurrencyCode;
}) {
  const money = (n: number) => formatMoney(n, currency);
  if (calculatorId === "rental-yield-calculator")
    return (
      <div className="grid gap-5 lg:grid-cols-2">
        <ChartPanel title="Gross and net yield">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[
                {
                  name: "Yield",
                  gross: Number(value["grossYield"]),
                  net: Number(value["netYield"]),
                },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis unit="%" />
              <Tooltip formatter={(n) => `${Number(n).toFixed(2)}%`} />
              <Legend />
              <Bar dataKey="gross" name="Gross yield" fill="#b08b43" />
              <Bar dataKey="net" name="Net yield" fill="#132336" />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Annual income breakdown">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[
                  { name: "NOI", value: Math.max(0, Number(value["netOperatingIncome"])) },
                  {
                    name: "Operating expenses",
                    value: Math.max(0, Number(value["annualExpenses"])),
                  },
                  { name: "Vacancy loss", value: Math.max(0, Number(value["vacancyLoss"])) },
                ]}
                dataKey="value"
                nameKey="name"
                outerRadius={86}
                label={(item) => item.name}
              >
                {[0, 1, 2].map((i) => (
                  <Cell key={i} fill={colors[i]} />
                ))}
              </Pie>
              <Tooltip formatter={(n) => money(Number(n))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>
    );
  if (calculatorId === "mortgage-calculator") {
    const schedule = value["schedule"] as Array<{ paymentNumber: number; balance: number }>;
    const yearly = schedule
      .filter((_, i) => (i + 1) % 12 === 0)
      .map((entry) => ({ year: entry.paymentNumber / 12, balance: entry.balance }));
    return (
      <div className="grid gap-5 lg:grid-cols-2">
        <ChartPanel title="Loan balance over time">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={yearly}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis tickFormatter={(n) => money(Number(n))} />
              <Tooltip formatter={(n) => money(Number(n))} />
              <Line
                type="monotone"
                dataKey="balance"
                name="Remaining balance"
                stroke="#b08b43"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Principal and interest">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[
                  { name: "Principal", value: Number(value["loanPrincipal"]) },
                  { name: "Interest", value: Number(value["totalInterest"]) },
                ]}
                dataKey="value"
                nameKey="name"
                outerRadius={85}
                label={(item) => item.name}
              >
                {[0, 1].map((i) => (
                  <Cell key={i} fill={colors[i]} />
                ))}
              </Pie>
              <Tooltip formatter={(n) => money(Number(n))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>
    );
  }
  if (calculatorId === "property-roi-calculator")
    return (
      <ChartPanel title="Return breakdown (estimates)">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={[
              { name: "Investment", cash: Number(value["initialCashInvestment"]) },
              { name: "Rental profit", cash: Number(value["totalRentalProfit"]) },
              { name: "Appreciation", cash: Number(value["appreciation"]) },
              { name: "Selling costs", cash: -Number(value["sellingCosts"]) },
            ]}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis tickFormatter={(n) => money(Number(n))} />
            <Tooltip formatter={(n) => money(Number(n))} />
            <Bar dataKey="cash" name="Amount" fill="#b08b43" />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>
    );
  const projection = value["projection"] as Array<{
    year: number;
    grossIncome: number;
    operatingExpenses: number;
    vacancy: number;
    mortgage: number;
    noi: number;
    cashFlow: number;
  }>;
  return (
    <ChartPanel title="Projected annual income and costs">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={projection}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" label={{ value: "Year", position: "insideBottom", offset: -4 }} />
          <YAxis tickFormatter={(n) => money(Number(n))} />
          <Tooltip formatter={(n) => money(Number(n))} />
          <Legend />
          <Bar dataKey="grossIncome" name="Gross income" fill="#b08b43" />
          <Bar dataKey="operatingExpenses" name="Operating expenses" fill="#5f7891" />
          <Bar dataKey="vacancy" name="Vacancy allowance" fill="#b8c5d1" />
          <Bar dataKey="mortgage" name="Mortgage" fill="#132336" />
          <Line
            type="monotone"
            dataKey="cashFlow"
            name="Cash flow after mortgage"
            stroke="#075985"
            strokeWidth={2}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
}
function AmortizationTable({
  schedule,
  currency,
}: {
  schedule: Array<{ paymentNumber: number; principal: number; interest: number; balance: number }>;
  currency: CurrencyCode;
}) {
  return (
    <details className="mt-6 rounded-2xl border border-border bg-card p-5">
      <summary className="cursor-pointer font-semibold">
        Full monthly amortization schedule ({schedule.length} payments)
      </summary>
      <div className="mt-4 max-h-96 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-card text-left">
            <tr>
              {["Payment", "Principal", "Interest", "Remaining balance"].map((item) => (
                <th className="border-b p-2" key={item}>
                  {item}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schedule.map((row) => (
              <tr className="border-b border-border/60" key={row.paymentNumber}>
                <td className="p-2">{row.paymentNumber}</td>
                <td className="p-2">{formatMoney(row.principal, currency)}</td>
                <td className="p-2">{formatMoney(row.interest, currency)}</td>
                <td className="p-2">{formatMoney(row.balance, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
function RelatedTools({ current }: { current: CalculatorId }) {
  return (
    <nav aria-label="Related calculators" className="mt-8">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Related calculators
      </h2>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(calculatorInfo) as CalculatorId[])
          .filter((id) => id !== current)
          .map((id) => (
            <Link
              key={id}
              to={calculatorInfo[id].path}
              className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary/50"
            >
              {calculatorInfo[id].shortTitle}
            </Link>
          ))}
        <Link
          to="/tools/property-comparison"
          className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary/50"
        >
          Property comparison
        </Link>
      </div>
    </nav>
  );
}
