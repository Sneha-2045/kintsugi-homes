import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { authenticate, type AuthenticatedRequest } from "./auth-router.ts";
import { connectMongo } from "./mongo.ts";
import { RewardAccount, RewardTransaction } from "./models.ts";

export const rewardRouter = Router();
const wrap = (fn: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response, next: NextFunction) => { try { await fn(req, res); } catch (error) { next(error); } };
const rewards = new Map([["Rent discount", 500], ["Cashback", 1000], ["Gift card", 2000], ["Exclusive offer", 500]]);
rewardRouter.use(authenticate);
rewardRouter.get("/", wrap(async (req, res) => {
  await connectMongo(); const userId = (req as AuthenticatedRequest).authUser!.id;
  const rows = await RewardTransaction.find({ userId }).sort({ createdAt: -1 }).limit(500).lean();
  return res.json({ transactions: rows.map((row) => ({ id: String(row._id), kind: row.kind, points: row.points, description: row.description, created_at: row.createdAt.toISOString() })) });
}));
rewardRouter.post("/redeem", wrap(async (req, res) => {
  await connectMongo(); const body = z.object({ name: z.string().max(100), points: z.number().int().positive() }).strict().parse(req.body);
  if (rewards.get(body.name) !== body.points) return res.status(400).json({ error: "That reward is not available." });
  const userId = (req as AuthenticatedRequest).authUser!.id;
  const account = await RewardAccount.findOneAndUpdate({ userId, points: { $gte: body.points } }, { $inc: { points: -body.points } }, { new: true });
  if (!account) return res.status(409).json({ error: "Not enough points for this reward." });
  try { await RewardTransaction.create({ userId, kind: "redeemed", points: body.points, rewardName: body.name, description: `${body.name} redeemed` }); }
  catch (error) { await RewardAccount.updateOne({ userId }, { $inc: { points: body.points } }); throw error; }
  return res.json({ success: true, balance: account.points });
}));
