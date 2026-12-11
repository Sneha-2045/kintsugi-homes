import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { authenticate, type AuthenticatedRequest } from "./auth-router.ts";
import { connectMongo } from "./mongo.ts";
import { SavedCalculation } from "./models.ts";

export const calculationRouter = Router();
const calculatorTypes = [
  "rental-yield-calculator",
  "property-roi-calculator",
  "mortgage-calculator",
  "rental-affordability-calculator",
  "investment-cash-flow-calculator",
  "property-comparison",
] as const;
const inputSchema = z
  .record(z.string(), z.unknown())
  .refine((value) => JSON.stringify(value).length <= 24000, "Scenario inputs are too large.");
const createSchema = z
  .object({
    calculatorType: z.enum(calculatorTypes),
    name: z.string().trim().min(1).max(80),
    inputs: inputSchema,
    currency: z.string().regex(/^[A-Z]{3}$/),
  })
  .strict();
const wrap =
  (handler: (req: Request, res: Response) => Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await handler(req, res);
    } catch (error) {
      next(error);
    }
  };
const userId = (req: Request) => (req as AuthenticatedRequest).authUser!.id;
const param = (req: Request) =>
  Array.isArray(req.params["id"]) ? (req.params["id"][0] ?? "") : (req.params["id"] ?? "");
const dto = (row: {
  _id: unknown;
  calculatorType: string;
  name: string;
  inputs: Record<string, unknown>;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: String(row._id),
  calculatorType: row.calculatorType,
  name: row.name,
  inputs: row.inputs,
  currency: row.currency,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

calculationRouter.use(authenticate);
calculationRouter.get(
  "/",
  wrap(async (req, res) => {
    await connectMongo();
    const type = req.query["calculatorType"];
    const filter = {
      userId: userId(req),
      ...(typeof type === "string" &&
      calculatorTypes.includes(type as (typeof calculatorTypes)[number])
        ? { calculatorType: type }
        : {}),
    };
    const rows = await SavedCalculation.find(filter).sort({ updatedAt: -1 }).limit(100).lean();
    return res.json({ calculations: rows.map(dto) });
  }),
);
calculationRouter.post(
  "/",
  wrap(async (req, res) => {
    await connectMongo();
    const body = createSchema.parse(req.body);
    const row = await SavedCalculation.create({ ...body, userId: userId(req) });
    return res.status(201).json({ calculation: dto(row) });
  }),
);
calculationRouter.patch(
  "/:id",
  wrap(async (req, res) => {
    await connectMongo();
    const id = param(req);
    if (!/^[a-f\d]{24}$/i.test(id))
      return res.status(400).json({ error: "Invalid saved calculation." });
    const body = createSchema
      .partial()
      .strict()
      .refine((value) => Object.keys(value).length > 0)
      .parse(req.body);
    const row = await SavedCalculation.findOneAndUpdate(
      { _id: id, userId: userId(req) },
      { $set: body },
      { new: true, runValidators: true },
    ).lean();
    return row
      ? res.json({ calculation: dto(row) })
      : res.status(404).json({ error: "Saved calculation not found." });
  }),
);
calculationRouter.delete(
  "/:id",
  wrap(async (req, res) => {
    await connectMongo();
    const id = param(req);
    if (!/^[a-f\d]{24}$/i.test(id))
      return res.status(400).json({ error: "Invalid saved calculation." });
    const result = await SavedCalculation.deleteOne({ _id: id, userId: userId(req) });
    return result.deletedCount
      ? res.status(204).end()
      : res.status(404).json({ error: "Saved calculation not found." });
  }),
);
