import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Calculator, ChevronDown, ShieldCheck } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { calculateMortgage } from "@/lib/investment-calculators";

export type MortgageTerm = 10 | 15 | 20 | 25 | 30;
export type MortgageCalculationRequest = {
  propertyPrice: number;
  downPayment: number;
  annualPropertyTaxes: number;
  annualInsurance: number;
  monthlyHoa: number;
  interestRate?: number;
  loanTerm: 15 | 30;
};
type Result = ReturnType<typeof calculateMortgage>;
type Term = MortgageTerm;
type Request = MortgageCalculationRequest;

const fmt = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
const inputClass =
  "mt-2 block w-full rounded-xl border border-slate-600 bg-slate-950 px-3 py-3 text-base text-white outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20";
const labelClass = "block text-sm font-semibold text-slate-200";
const chartColors = ["#60a5fa", "#f4c66a", "#34d399", "#a78bfa", "#fb7185"];

function Field({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 100,
  suffix,
  id,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  id?: string;
  placeholder?: string;
}) {
  return (
    <label className={labelClass}>
      {label}
      <span className="relative block">
        <input
          type="number"
          id={id}
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} ${suffix ? "pr-12" : ""}`}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
            {suffix}
          </span>
        ) : null}
      </span>
    </label>
  );
}

export function MortgagePlanningTools({
  rate15,
  rate30,
  onVerify,
  verifyPending,
  verifiedResult,
  verifyError,
  term,
  onTermChange,
}: {
  rate15?: number;
  rate30?: number;
  onVerify: (request: Request) => void;
  verifyPending: boolean;
  verifiedResult?: { result: { totalMonthlyPayment: number }; loanTerm: number };
  verifyError?: string;
  term: MortgageTerm;
  onTermChange: (term: MortgageTerm) => void;
}) {
  const [price, setPrice] = useState("400000");
  const [down, setDown] = useState("80000");
  const [rate, setRate] = useState("");
  const [taxes, setTaxes] = useState("4800");
  const [insurance, setInsurance] = useState("1800");
  const [hoa, setHoa] = useState("0");
  const [pmi, setPmi] = useState("0");
  const [view, setView] = useState<"yearly" | "monthly">("yearly");
  const [expandedYear, setExpandedYear] = useState<number | null>(1);
  const [income, setIncome] = useState("120000");
  const [debt, setDebt] = useState("500");
  const [availableDown, setAvailableDown] = useState("80000");
  const [affordRate, setAffordRate] = useState("");
  const [affordTerm, setAffordTerm] = useState<15 | 30>(30);

  const propertyPrice = Number(price);
  const downPayment = Number(down);
  const annualRate = rate.trim() ? Number(rate) : term === 15 ? rate15 : rate30;
  const validInputs =
    Number.isFinite(propertyPrice) &&
    propertyPrice > 0 &&
    Number.isFinite(downPayment) &&
    downPayment >= 0 &&
    downPayment <= propertyPrice &&
    annualRate != null &&
    Number.isFinite(annualRate) &&
    annualRate >= 0 &&
    annualRate <= 30 &&
    [taxes, insurance, hoa, pmi].every(
      (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
    );
  const pmiApplies = propertyPrice > 0 && downPayment / propertyPrice < 0.2;
  const pmiValue = pmiApplies ? Number(pmi) || 0 : 0;

  const mortgage = useMemo<Result | null>(() => {
    if (!validInputs || annualRate == null) return null;
    try {
      return calculateMortgage({
        propertyPrice,
        downPaymentAmount: downPayment,
        annualInterestPercent: annualRate,
        years: term,
        annualPropertyTax: Number(taxes),
        annualInsurance: Number(insurance),
        monthlyHoa: Number(hoa),
        monthlyPmi: pmiValue,
      });
    } catch {
      return null;
    }
  }, [annualRate, downPayment, hoa, insurance, pmiValue, propertyPrice, taxes, term, validInputs]);

  const pieData = mortgage
    ? [
        { name: "Principal & interest", value: mortgage.principalAndInterest },
        { name: "Property taxes", value: mortgage.monthlyTaxes },
        { name: "Home insurance", value: mortgage.monthlyInsurance },
        { name: "HOA", value: mortgage.monthlyHoa },
        { name: "PMI", value: mortgage.monthlyPmi },
      ].filter((item) => item.value > 0)
    : [];
  const yearlySchedule = useMemo(() => {
    if (!mortgage) return [];
    const years = new Map<
      number,
      {
        year: number;
        principal: number;
        interest: number;
        payment: number;
        balance: number;
        months: Result["schedule"];
      }
    >();
    for (const row of mortgage.schedule) {
      const year = Math.ceil(row.paymentNumber / 12);
      const existing = years.get(year) ?? {
        year,
        principal: 0,
        interest: 0,
        payment: 0,
        balance: row.balance,
        months: [],
      };
      existing.principal += row.principal;
      existing.interest += row.interest;
      existing.payment += row.payment;
      existing.balance = row.balance;
      existing.months.push(row);
      years.set(year, existing);
    }
    return [...years.values()];
  }, [mortgage]);

  const affordability = useMemo(() => {
    const annualIncome = Number(income);
    const monthlyDebt = Number(debt);
    const cashDown = Number(availableDown);
    const estimateRate = affordRate.trim() ? Number(affordRate) : rate30;
    if (
      !Number.isFinite(annualIncome) ||
      annualIncome <= 0 ||
      !Number.isFinite(monthlyDebt) ||
      monthlyDebt < 0 ||
      !Number.isFinite(cashDown) ||
      cashDown < 0 ||
      estimateRate == null ||
      !Number.isFinite(estimateRate) ||
      estimateRate < 0 ||
      estimateRate > 30
    )
      return null;
    const monthlyIncome = annualIncome / 12;
    const debtLimit = Math.max(0, monthlyIncome * 0.36 - monthlyDebt);
    const housingBudget = Math.min(monthlyIncome * 0.28, debtLimit);
    const conservativeBudget = Math.min(monthlyIncome * 0.25, debtLimit);
    const principalForPayment = (payment: number) => {
      const monthlyRate = estimateRate / 100 / 12;
      const count = affordTerm * 12;
      if (monthlyRate === 0) return payment * count;
      const factor = (1 + monthlyRate) ** count;
      return (payment * (factor - 1)) / (monthlyRate * factor);
    };
    const lowerLoan = principalForPayment(conservativeBudget);
    const upperLoan = principalForPayment(housingBudget);
    return {
      lowerPrice: Math.max(0, lowerLoan) + cashDown,
      upperPrice: Math.max(0, upperLoan) + cashDown,
      monthlyPayment: housingBudget,
      dti: ((monthlyDebt + housingBudget) / monthlyIncome) * 100,
      rate: estimateRate,
      monthlyIncome,
    };
  }, [affordRate, affordTerm, availableDown, debt, income, rate30]);

  const downPaymentPreset = (percent: number) => {
    if (Number.isFinite(propertyPrice) && propertyPrice > 0)
      setDown(String(Math.round((propertyPrice * percent) / 100)));
  };
  const sendEstimate = (loanTerm: 15 | 30) => {
    if (!mortgage || annualRate == null) return;
    onVerify({
      propertyPrice,
      downPayment,
      annualPropertyTaxes: Number(taxes),
      annualInsurance: Number(insurance),
      monthlyHoa: Number(hoa),
      ...(rate.trim() ? { interestRate: annualRate } : {}),
      loanTerm,
    });
  };

  return (
    <section
      id="payment-calculator"
      aria-labelledby="calculator-heading"
      className="mb-16 space-y-8"
    >
      <div className="rounded-3xl border border-blue-900/80 bg-gradient-to-br from-[#10213a] to-[#0c1727] p-5 shadow-2xl shadow-black/20 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <span className="inline-flex rounded-xl bg-blue-500/15 p-3 text-blue-300">
              <Calculator />
            </span>
            <h2 id="calculator-heading" className="mt-4 text-3xl font-bold text-white">
              Personalized mortgage calculator
            </h2>
            <p className="mt-3 leading-7 text-slate-300">
              Adjust your assumptions and see the monthly estimate update instantly. Use published
              fixed averages or enter your own rate.
            </p>
            <div className="mt-5 rounded-xl border border-slate-700 bg-slate-950/50 p-4 text-sm text-slate-300">
              <ShieldCheck className="mr-2 inline text-emerald-300" size={17} />
              Planning estimate only. Lenders determine actual terms and closing costs.
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Property price" value={price} onChange={setPrice} min={1} />
            <Field
              id="down-payment-amount"
              label="Down payment amount"
              value={down}
              onChange={setDown}
            />
            <Field
              label="Down payment percentage"
              value={
                propertyPrice > 0 && down !== ""
                  ? ((downPayment / propertyPrice) * 100).toFixed(1)
                  : "0"
              }
              onChange={(value) => {
                const percent = Number(value);
                if (Number.isFinite(percent) && propertyPrice > 0)
                  setDown(
                    String(Math.round((propertyPrice * Math.min(100, Math.max(0, percent))) / 100)),
                  );
              }}
              min={0}
              max={30}
              step={0.5}
              suffix="%"
            />
            <label className={labelClass}>
              Loan duration
              <select
                id="loan-term"
                value={term}
                onChange={(event) => onTermChange(Number(event.target.value) as Term)}
                className={inputClass}
              >
                {[10, 15, 20, 25, 30].map((years) => (
                  <option key={years} value={years}>
                    {years} years
                  </option>
                ))}
              </select>
            </label>
            <Field
              label="Annual interest rate override (optional)"
              value={rate}
              placeholder={
                annualRate == null
                  ? "Enter a rate"
                  : `Published reference ${annualRate.toFixed(2)}%`
              }
              onChange={setRate}
              min={0}
              max={30}
              step={0.01}
              suffix="%"
            />
            <Field label="Annual property taxes" value={taxes} onChange={setTaxes} />
            <Field label="Annual homeowners insurance" value={insurance} onChange={setInsurance} />
            <Field label="Monthly HOA fees" value={hoa} onChange={setHoa} />
            <Field label="Monthly PMI estimate" value={pmi} onChange={setPmi} step={25} />
            {rate.trim() ? (
              <div className="rounded-xl border border-blue-900 bg-blue-950/35 p-3 text-xs leading-5 text-blue-100 sm:col-span-2">
                Using your rate assumption. Clear the rate field to return to the published
                fixed-rate benchmark.
              </div>
            ) : term === 15 && rate15 != null ? (
              <div className="rounded-xl border border-blue-900 bg-blue-950/35 p-3 text-xs leading-5 text-blue-100 sm:col-span-2">
                Using the provider’s published 15-year fixed rate. For 10-, 20-, 25-, and 30-year
                terms, the calculator uses the published 30-year fixed rate as a reference
                assumption; those custom terms are not provider quotes.
              </div>
            ) : rate30 != null ? (
              <div className="rounded-xl border border-blue-900 bg-blue-950/35 p-3 text-xs leading-5 text-blue-100 sm:col-span-2">
                Using the published 30-year fixed rate as a reference assumption. The provider does
                not publish rate data for this custom loan duration.
              </div>
            ) : (
              <div className="rounded-xl border border-amber-800 bg-amber-950/30 p-3 text-xs leading-5 text-amber-100 sm:col-span-2">
                Enter an interest rate to calculate while published rate data is unavailable.
              </div>
            )}
            {pmiApplies ? (
              <p className="text-xs text-slate-400 sm:col-span-2">
                PMI may apply because the down payment is below 20%. Enter your own monthly
                estimate; actual PMI depends on your lender and loan.
              </p>
            ) : (
              <p className="text-xs text-slate-400 sm:col-span-2">
                PMI is excluded at a down payment of 20% or more in this estimate.
              </p>
            )}
          </div>
        </div>

        {!validInputs ? (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-rose-800 bg-rose-950/30 p-4 text-sm text-rose-100"
          >
            Check your inputs. Price must be positive, down payment cannot exceed price, and costs
            and rate must be valid non-negative amounts.
          </p>
        ) : null}

        {mortgage ? (
          <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_0.8fr]">
            <div className="rounded-2xl border border-slate-700 bg-slate-950/50 p-5 sm:p-6">
              <p className="text-sm font-semibold text-slate-400">
                Estimated total monthly payment
              </p>
              <p className="mt-1 text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {fmt(mortgage.totalMonthlyPayment)}
                <span className="text-base font-medium text-slate-400"> / month</span>
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Metric label="Principal & interest" value={fmt(mortgage.principalAndInterest)} />
                <Metric label="Property taxes" value={fmt(mortgage.monthlyTaxes)} />
                <Metric label="Homeowners insurance" value={fmt(mortgage.monthlyInsurance)} />
                <Metric label="HOA" value={fmt(mortgage.monthlyHoa)} />
                <Metric label="PMI" value={fmt(mortgage.monthlyPmi)} />
                <Metric label="Loan amount" value={fmt(mortgage.loanPrincipal)} />
                <Metric label="Total interest" value={fmt(mortgage.totalInterest)} />
                <Metric label="Total loan repayment" value={fmt(mortgage.totalRepayment)} />
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                {([15, 30] as const).map((loanTerm) => (
                  <button
                    key={loanTerm}
                    disabled={!validInputs || annualRate == null || verifyPending}
                    onClick={() => sendEstimate(loanTerm)}
                    className="rounded-xl bg-blue-500 px-4 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Verify {loanTerm}-year estimate with Rylestate{" "}
                    <ArrowRight className="ml-1 inline" size={15} />
                  </button>
                ))}
              </div>
              {verifyPending ? (
                <p className="mt-3 text-sm text-slate-400">Checking the API estimate…</p>
              ) : null}
              {verifyError ? (
                <p role="alert" className="mt-3 text-sm text-rose-300">
                  {verifyError}
                </p>
              ) : null}
              {verifiedResult ? (
                <p className="mt-3 text-sm text-emerald-300">
                  Backend verified {verifiedResult.loanTerm}-year monthly total:{" "}
                  {fmt(verifiedResult.result.totalMonthlyPayment)}
                </p>
              ) : null}
            </div>

            <div className="rounded-2xl border border-slate-700 bg-slate-950/50 p-5">
              <h3 className="font-bold text-white">Monthly payment breakdown</h3>
              <div
                className="mt-2 h-56"
                role="img"
                aria-label="Donut chart of estimated monthly mortgage costs"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={82}
                      paddingAngle={2}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => fmt(Number(value))}
                      contentStyle={{
                        background: "#101d30",
                        borderColor: "#354761",
                        borderRadius: 12,
                        color: "#fff",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {pieData.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2 text-xs text-slate-300"
                  >
                    <span>
                      <i
                        className="mr-2 inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: chartColors[index % chartColors.length] }}
                      />
                      {item.name}
                    </span>
                    <strong className="text-white">{fmt(item.value)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section
          className="rounded-3xl border border-slate-700 bg-slate-900/65 p-5 sm:p-7"
          aria-labelledby="down-payment-heading"
        >
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-300">
            Explore scenarios
          </p>
          <h3 id="down-payment-heading" className="mt-2 text-2xl font-bold text-white">
            Try a different down payment
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Selecting a percentage updates the calculator above, including loan balance and total
            interest.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {[5, 10, 15, 20].map((percent) => (
              <button
                key={percent}
                onClick={() => downPaymentPreset(percent)}
                className="rounded-full border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-blue-400 hover:bg-blue-500/10"
              >
                {percent}% · {fmt((propertyPrice * percent) / 100)}
              </button>
            ))}
            <button
              onClick={() => document.getElementById("down-payment-amount")?.focus()}
              className="rounded-full border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-blue-400 hover:bg-blue-500/10"
            >
              Custom amount
            </button>
          </div>
          {mortgage ? (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Metric
                label="Down payment"
                value={`${fmt(mortgage.downPayment)} (${propertyPrice ? ((mortgage.downPayment / propertyPrice) * 100).toFixed(1) : "0.0"}%)`}
              />
              <Metric label="Loan amount" value={fmt(mortgage.loanPrincipal)} />
              <Metric label="Monthly estimate" value={fmt(mortgage.totalMonthlyPayment)} />
              <Metric label="Total interest" value={fmt(mortgage.totalInterest)} />
              <Metric
                label="PMI assumption"
                value={
                  mortgage.monthlyPmi > 0
                    ? `${fmt(mortgage.monthlyPmi)} / month`
                    : pmiApplies
                      ? "Enter an estimate above"
                      : "Not included"
                }
              />
            </div>
          ) : (
            <p className="mt-5 text-sm text-slate-400">
              Enter valid calculator inputs to see down-payment scenarios.
            </p>
          )}
        </section>

        <section
          className="rounded-3xl border border-slate-700 bg-slate-900/65 p-5 sm:p-7"
          aria-labelledby="affordability-heading"
        >
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-300">
            Budget planning
          </p>
          <h3 id="affordability-heading" className="mt-2 text-2xl font-bold text-white">
            Mortgage affordability estimate
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Uses a 28% housing and 36% total debt-to-income planning guideline. This is not a
            lending approval.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Annual household income" value={income} onChange={setIncome} min={1} />
            <Field label="Monthly debt payments" value={debt} onChange={setDebt} />
            <Field
              label="Available down payment"
              value={availableDown}
              onChange={setAvailableDown}
            />
            <Field
              label="Estimated interest rate"
              value={affordRate}
              placeholder={
                rate30 == null ? "Enter a rate" : `Published 30-year ${rate30.toFixed(2)}%`
              }
              onChange={setAffordRate}
              step={0.01}
              suffix="%"
            />
            <label className={labelClass}>
              Loan term
              <select
                value={affordTerm}
                onChange={(event) => setAffordTerm(Number(event.target.value) as 15 | 30)}
                className={inputClass}
              >
                <option value={15}>15 years</option>
                <option value={30}>30 years</option>
              </select>
            </label>
          </div>
          {affordability ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Metric
                label="Estimated home price range"
                value={`${fmt(affordability.lowerPrice)} – ${fmt(affordability.upperPrice)}`}
              />
              <Metric
                label="Payment budget at upper range"
                value={`${fmt(affordability.monthlyPayment)} / month`}
              />
              <Metric
                label="Estimated DTI at upper range"
                value={`${affordability.dti.toFixed(1)}%`}
              />
              <Metric
                label="Rate and term assumed"
                value={`${affordability.rate.toFixed(2)}% · ${affordTerm} years`}
              />
            </div>
          ) : (
            <p className="mt-4 text-sm text-amber-200">
              Enter income, debts, down payment, and a valid rate to calculate an estimate.
            </p>
          )}
          <p className="mt-3 text-xs leading-5 text-slate-400">
            Estimate includes principal and interest only. Taxes, insurance, HOA, PMI, utilities,
            closing costs, and lender qualification are not included.
          </p>
        </section>
      </div>

      {mortgage ? (
        <section
          className="rounded-3xl border border-slate-700 bg-slate-900/65 p-5 sm:p-7"
          aria-labelledby="amortization-heading"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-300">
                Paydown timeline
              </p>
              <h3 id="amortization-heading" className="mt-2 text-2xl font-bold text-white">
                Amortization schedule
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                {mortgage.schedule.length} monthly payments · Total interest{" "}
                {fmt(mortgage.totalInterest)}
              </p>
            </div>
            <div className="flex rounded-xl border border-slate-600 p-1" aria-label="Schedule view">
              {(["yearly", "monthly"] as const).map((mode) => (
                <button
                  key={mode}
                  aria-pressed={view === mode}
                  onClick={() => setView(mode)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${view === mode ? "bg-blue-500 text-white" : "text-slate-300 hover:bg-slate-800"}`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-700">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-950 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  {view === "yearly" ? (
                    <th className="p-3">Year</th>
                  ) : (
                    <th className="p-3">Month</th>
                  )}
                  <th className="p-3">Principal</th>
                  <th className="p-3">Interest</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Remaining balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {view === "monthly"
                  ? mortgage.schedule.map((row) => (
                      <tr key={row.paymentNumber}>
                        <td className="p-3">
                          Year {Math.ceil(row.paymentNumber / 12)}, month{" "}
                          {((row.paymentNumber - 1) % 12) + 1}
                        </td>
                        <td className="p-3">{fmt(row.principal)}</td>
                        <td className="p-3">{fmt(row.interest)}</td>
                        <td className="p-3">{fmt(row.payment)}</td>
                        <td className="p-3">{fmt(row.balance)}</td>
                      </tr>
                    ))
                  : yearlySchedule.map((row) => (
                      <FragmentYear
                        key={row.year}
                        row={row}
                        expanded={expandedYear === row.year}
                        onToggle={() =>
                          setExpandedYear(expandedYear === row.year ? null : row.year)
                        }
                      />
                    ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <aside className="flex flex-col justify-between gap-5 rounded-3xl border border-blue-900/70 bg-gradient-to-r from-[#10213a] to-[#101d30] p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">Next step</p>
          <h3 className="mt-2 text-2xl font-bold text-white">Ready to keep planning?</h3>
          <p className="mt-2 text-sm text-slate-300">
            Browse available properties or connect with a local real estate professional.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/properties"
            className="rounded-xl bg-blue-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-400"
          >
            Explore properties <ArrowRight className="ml-1 inline" size={15} />
          </Link>
          <Link
            to="/find-an-agent"
            className="rounded-xl border border-slate-500 px-4 py-3 text-sm font-bold text-slate-100 transition hover:bg-slate-800"
          >
            Find an agent
          </Link>
          <a
            href="https://www.consumerfinance.gov/consumer-tools/mortgages/shopping-for-a-mortgage/"
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-slate-500 px-4 py-3 text-sm font-bold text-slate-100 transition hover:bg-slate-800"
          >
            Learn how to shop for a lender
          </a>
          <a
            href="#today-heading"
            className="rounded-xl border border-blue-400 px-4 py-3 text-sm font-bold text-blue-100 transition hover:bg-blue-500/10"
          >
            Compare mortgage rates
          </a>
          <a
            href="#payment-calculator"
            className="rounded-xl border border-blue-400 px-4 py-3 text-sm font-bold text-blue-100 transition hover:bg-blue-500/10"
          >
            Calculate my mortgage
          </a>
        </div>
      </aside>
    </section>
  );
}

function FragmentYear({
  row,
  expanded,
  onToggle,
}: {
  row: {
    year: number;
    principal: number;
    interest: number;
    payment: number;
    balance: number;
    months: Result["schedule"];
  };
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr>
        <td className="p-3">
          <button
            onClick={onToggle}
            aria-expanded={expanded}
            className="inline-flex items-center gap-2 font-semibold text-white hover:text-blue-300"
          >
            <ChevronDown size={15} className={`transition ${expanded ? "rotate-180" : ""}`} /> Year{" "}
            {row.year}
          </button>
        </td>
        <td className="p-3">{fmt(row.principal)}</td>
        <td className="p-3">{fmt(row.interest)}</td>
        <td className="p-3">{fmt(row.payment)}</td>
        <td className="p-3">{fmt(row.balance)}</td>
      </tr>
      {expanded
        ? row.months.map((month) => (
            <tr key={month.paymentNumber} className="bg-slate-950/50 text-slate-400">
              <td className="p-3 pl-10">Month {((month.paymentNumber - 1) % 12) + 1}</td>
              <td className="p-3">{fmt(month.principal)}</td>
              <td className="p-3">{fmt(month.interest)}</td>
              <td className="p-3">{fmt(month.payment)}</td>
              <td className="p-3">{fmt(month.balance)}</td>
            </tr>
          ))
        : null}
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 font-bold text-white">{value}</p>
    </div>
  );
}
