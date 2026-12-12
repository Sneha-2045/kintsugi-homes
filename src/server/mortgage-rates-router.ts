import { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import { calculateMortgage } from "../lib/investment-calculators.ts";
import { connectMongo } from "./mongo.ts";
import {
  getCurrentMortgageRates,
  getMortgageRateHistory,
  mortgageRatePeriod,
  refreshMortgageRates,
} from "./mortgage-rates.service.ts";

export const mortgageRatesRouter = Router();
const wrap =
  (handler: (req: Request, res: Response) => Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await handler(req, res);
    } catch (error) {
      next(error);
    }
  };
const numberQuery = (value: unknown) =>
  typeof value === "string" && value.trim() ? Number(value) : NaN;
const calculatorSchema = z
  .object({
    propertyPrice: z.number().positive().max(1_000_000_000_000),
    downPayment: z.number().min(0).max(1_000_000_000_000),
    interestRate: z.number().min(0).max(100).optional(),
    loanTerm: z.union([z.literal(15), z.literal(30)]).default(30),
    annualPropertyTaxes: z.number().min(0).max(1_000_000_000).default(0),
    annualInsurance: z.number().min(0).max(1_000_000_000).default(0),
    monthlyHoa: z.number().min(0).max(1_000_000_000).default(0),
  })
  .strict()
  .refine((value) => value.downPayment <= value.propertyPrice, {
    message: "Down payment cannot exceed property price.",
    path: ["downPayment"],
  });

mortgageRatesRouter.get(
  "/current",
  wrap(async (_req, res) => {
    return res.json(await getCurrentMortgageRates());
  }),
);

mortgageRatesRouter.get(
  "/history",
  wrap(async (req, res) => {
    const period = mortgageRatePeriod(req.query["period"] ?? "1y");
    if (!period)
      return res.status(400).json({ error: "Choose a history period: 1m, 3m, 6m, 1y or 5y." });
    return res.json(await getMortgageRateHistory(period));
  }),
);

mortgageRatesRouter.get(
  "/compare",
  wrap(async (req, res) => {
    const propertyPrice = numberQuery(req.query["propertyPrice"]);
    const downPayment = numberQuery(req.query["downPayment"]);
    if (
      !Number.isFinite(propertyPrice) ||
      propertyPrice <= 0 ||
      !Number.isFinite(downPayment) ||
      downPayment < 0 ||
      downPayment > propertyPrice
    )
      return res.status(400).json({
        error:
          "Provide a propertyPrice above zero and a downPayment between zero and the property price.",
      });
    const current = await getCurrentMortgageRates();
    if (!current.available)
      return res.status(503).json({
        error: current.warning ?? "Published mortgage rates are not available.",
        code: "RATES_UNAVAILABLE",
      });
    const common = { propertyPrice, downPaymentAmount: downPayment };
    return res.json({
      publishedDate: current.rates.date,
      scenarios: [
        {
          termYears: 30,
          annualInterestPercent: current.rates.frm30,
          ...calculateMortgage({
            ...common,
            annualInterestPercent: current.rates.frm30,
            years: 30,
          }),
        },
        {
          termYears: 15,
          annualInterestPercent: current.rates.frm15,
          ...calculateMortgage({
            ...common,
            annualInterestPercent: current.rates.frm15,
            years: 15,
          }),
        },
      ],
    });
  }),
);

mortgageRatesRouter.post(
  "/calculate",
  wrap(async (req, res) => {
    const input = calculatorSchema.parse(req.body);
    let current;
    if (input.interestRate === undefined) current = await getCurrentMortgageRates();
    const publishedRates = current?.available ? current.rates : null;
    if (input.interestRate === undefined && !publishedRates)
      return res.status(503).json({
        error: current?.warning ?? "Enter an interest rate or wait for verified published rates.",
        code: "RATES_UNAVAILABLE",
      });
    const rate =
      input.interestRate ?? (input.loanTerm === 15 ? publishedRates!.frm15 : publishedRates!.frm30);
    return res.json({
      rateSource: input.interestRate === undefined ? "api-ninjas" : "user-entered",
      publishedDate: input.interestRate === undefined ? publishedRates!.date : null,
      loanTerm: input.loanTerm,
      result: calculateMortgage({
        propertyPrice: input.propertyPrice,
        downPaymentAmount: input.downPayment,
        annualInterestPercent: rate,
        years: input.loanTerm,
        annualPropertyTax: input.annualPropertyTaxes,
        annualInsurance: input.annualInsurance,
        monthlyHoa: input.monthlyHoa,
      }),
    });
  }),
);

// Exported for the server's daily refresh timer and deterministic endpoint tests.
export const refreshPublishedMortgageRates = () => refreshMortgageRates();
export const ensureMortgageRatesMongo = () => connectMongo();
