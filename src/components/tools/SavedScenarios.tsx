import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Save, Trash2 } from "lucide-react";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/components/auth/AuthProvider";
import { api } from "@/lib/api";
import {
  calculateInvestmentCashFlow,
  calculateMortgage,
  calculatePropertyRoi,
  calculateRentalAffordability,
  calculateRentalYield,
  formatMoney,
  formatPercent,
  type CurrencyCode,
} from "@/lib/investment-calculators";

type Scenario = {
  id: string;
  calculatorType: string;
  name: string;
  inputs: Record<string, unknown>;
  currency: CurrencyCode;
  updatedAt: string;
};
type Props = {
  calculatorType: string;
  inputs: Record<string, unknown>;
  currency: CurrencyCode;
  onRestore: (inputs: Record<string, unknown>, currency: CurrencyCode) => void;
};

export function SavedScenarios({ calculatorType, inputs, currency, onRestore }: Props) {
  const { user, loading } = useAuth();
  const [rows, setRows] = useState<Scenario[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [name, setName] = useState("My scenario");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const result = await api<{ calculations: Scenario[] }>(
        `/api/calculations?calculatorType=${encodeURIComponent(calculatorType)}`,
      );
      setRows(result.calculations);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load saved scenarios.");
    }
  }, [calculatorType, user]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  if (loading) return null;
  if (!user)
    return (
      <aside className="mt-5 rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
        Use the calculator freely.{" "}
        <Link to="/login" className="font-semibold text-primary underline">
          Sign in
        </Link>{" "}
        to save and reopen scenarios.
      </aside>
    );
  async function save() {
    setBusy(true);
    setMessage("");
    try {
      const existing = rows.find((row) => row.id === selectedId);
      const result = await api<{ calculation: Scenario }>(
        existing ? `/api/calculations/${existing.id}` : "/api/calculations",
        {
          method: existing ? "PATCH" : "POST",
          body: JSON.stringify({
            calculatorType,
            name: name.trim() || "My scenario",
            inputs,
            currency,
          }),
        },
      );
      setSelectedId(result.calculation.id);
      setName(result.calculation.name);
      setMessage(existing ? "Scenario updated." : "Scenario saved.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this scenario.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!selectedId) return;
    setBusy(true);
    setMessage("");
    try {
      await api(`/api/calculations/${selectedId}`, { method: "DELETE" });
      setSelectedId("");
      setName("My scenario");
      setMessage("Scenario deleted.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete this scenario.");
    } finally {
      setBusy(false);
    }
  }
  function restore() {
    const selected = rows.find((row) => row.id === selectedId);
    if (!selected) return;
    onRestore(selected.inputs, selected.currency);
    setName(selected.name);
    setMessage("Saved inputs loaded. Results recalculate from these assumptions.");
  }
  function summary(row: Scenario) {
    try {
      if (row.calculatorType === "property-comparison")
        return `${Array.isArray(row.inputs["properties"]) ? row.inputs["properties"].length : 0} properties`;
      const values = row.inputs["values"] as Record<string, string>;
      const n = (key: string) => (values[key]?.trim() ? Number(values[key]) : undefined);
      if (row.calculatorType === "rental-yield-calculator") {
        const result = calculateRentalYield({
          purchasePrice: n("purchasePrice")!,
          monthlyRent: n("monthlyRent")!,
          annualTaxes: n("annualTaxes"),
          annualInsurance: n("annualInsurance"),
          annualMaintenance: n("annualMaintenance"),
          annualManagement: n("annualManagement"),
          otherAnnualExpenses: n("otherAnnualExpenses"),
          vacancyRatePercent: n("vacancyRatePercent"),
          closingCosts: n("closingCosts"),
          currency: row.currency,
        });
        return `Net yield ${formatPercent(result.netYield)} · ${formatMoney(result.monthlyNetRentalIncome, row.currency)}/mo net`;
      }
      if (row.calculatorType === "property-roi-calculator") {
        const result = calculatePropertyRoi({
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
          currency: row.currency,
        });
        return `ROI ${formatPercent(result.roiPercent)} · ${formatMoney(result.totalReturn, row.currency)} total return`;
      }
      if (row.calculatorType === "mortgage-calculator") {
        const result = calculateMortgage({
          propertyPrice: n("propertyPrice")!,
          ...(values["downPaymentMethod"] === "amount"
            ? { downPaymentAmount: n("downPaymentAmount") }
            : { downPaymentPercent: n("downPaymentPercent") }),
          annualInterestPercent: n("annualInterestPercent")!,
          years: Number(values["years"]) as 10 | 15 | 20 | 25 | 30,
          annualPropertyTax: n("annualPropertyTax"),
          annualInsurance: n("annualInsurance"),
          monthlyHoa: n("monthlyHoa"),
          monthlyPmi: n("monthlyPmi"),
          extraMonthlyPayment: n("extraMonthlyPayment"),
          currency: row.currency,
        });
        return `${formatMoney(result.totalMonthlyPayment, row.currency)}/mo total · ${formatMoney(result.totalInterest, row.currency)} interest`;
      }
      if (row.calculatorType === "rental-affordability-calculator") {
        const result = calculateRentalAffordability({
          monthlyGrossIncome: n("monthlyGrossIncome")!,
          monthlyNetIncome: n("monthlyNetIncome"),
          existingDebtPayments: n("existingDebtPayments"),
          utilities: n("utilities"),
          otherExpenses: n("otherExpenses"),
          desiredSavingsPercent: n("desiredSavingsPercent"),
          rentToIncomePercent: n("rentToIncomePercent")!,
          currency: row.currency,
        });
        return `${formatMoney(result.recommendedRent, row.currency)}/mo recommended · ${result.affordabilityCategory ?? "Unavailable"}`;
      }
      const mortgage =
        n("monthlyMortgage") ??
        calculateMortgage({
          propertyPrice: n("purchasePrice")!,
          downPaymentAmount: n("downPayment")!,
          annualInterestPercent: n("loanInterestPercent")!,
          years: Number(values["loanTermYears"]) as 10 | 15 | 20 | 25 | 30,
          currency: row.currency,
        }).principalAndInterest;
      const result = calculateInvestmentCashFlow({
        monthlyRent: n("monthlyRent")!,
        additionalMonthlyIncome: n("additionalMonthlyIncome"),
        annualRentIncreasePercent: n("annualRentIncreasePercent"),
        annualExpenseIncreasePercent: n("annualExpenseIncreasePercent"),
        monthlyMortgage: mortgage,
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
        currency: row.currency,
      });
      return `${formatMoney(result.monthlyCashFlow, row.currency)}/mo · cap rate ${formatPercent(result.capRate)}`;
    } catch {
      return "Could not calculate this saved scenario";
    }
  }
  return (
    <section
      className="mt-5 rounded-xl border border-border bg-background p-4"
      aria-label="Saved scenarios"
    >
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-48 flex-1 text-sm font-medium">
          Scenario name
          <input
            className="mt-1 min-h-10 w-full rounded-lg border border-border bg-card px-3"
            maxLength={80}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="min-w-48 flex-1 text-sm font-medium">
          Saved scenarios
          <select
            className="mt-1 min-h-10 w-full rounded-lg border border-border bg-card px-3"
            value={selectedId}
            onChange={(event) => {
              const id = event.target.value;
              setSelectedId(id);
              const row = rows.find((item) => item.id === id);
              if (row) setName(row.name);
            }}
          >
            <option value="">New scenario</option>
            {rows.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name} · {new Date(row.updatedAt).toLocaleDateString()}
              </option>
            ))}
          </select>
        </label>
        {selectedId ? (
          <Button type="button" variant="outline" onClick={restore} disabled={busy}>
            Load
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          onClick={() => void save()}
          disabled={busy || !name.trim()}
        >
          <Save className="h-4 w-4" />
          {busy ? "Saving…" : selectedId ? "Update scenario" : "Save scenario"}
        </Button>
        {selectedId ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => void remove()}
            disabled={busy}
            aria-label="Delete saved scenario"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        ) : null}
      </div>
      {message ? (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          {message}
        </p>
      ) : null}
      {rows.length > 1 ? (
        <div className="mt-4">
          <p className="text-xs text-muted-foreground">
            Select scenarios to compare their calculated outcomes. Saved scenarios remain private to
            your account.
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            {rows.map((row) => (
              <label key={row.id} className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={compareIds.includes(row.id)}
                  onChange={(event) =>
                    setCompareIds((ids) =>
                      event.target.checked ? [...ids, row.id] : ids.filter((id) => id !== row.id),
                    )
                  }
                />
                {row.name}
              </label>
            ))}
          </div>
          {compareIds.length > 0 ? (
            <div className="mt-3 overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead>
                  <tr>
                    <th className="border-b border-border p-3">Scenario</th>
                    <th className="border-b border-border p-3">Calculated outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {rows
                    .filter((row) => compareIds.includes(row.id))
                    .map((row) => (
                      <tr key={row.id} className="border-b border-border/60">
                        <th className="p-3 font-medium">{row.name}</th>
                        <td className="p-3">{summary(row)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
