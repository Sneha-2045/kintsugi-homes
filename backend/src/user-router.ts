import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { authenticate, type AuthenticatedRequest } from "./auth-router.ts";
import { User } from "./models.ts";

const router = Router();
const profileSchema = z
  .object({
    displayName: z.string().trim().min(2).max(160).optional(),
    phone: z.string().trim().min(7).max(40).optional(),
    accountType: z.enum(["buyer", "seller", "tenant", "landlord"]).optional(),
    profileImage: z.string().url().max(2000).optional(),
  })
  .strict();
const passwordSchema = z
  .object({ currentPassword: z.string().min(1).max(128), newPassword: z.string().min(8).max(128) })
  .strict();

function userId(request: AuthenticatedRequest) {
  if (!request.authUser) throw new Error("Sign in to continue.");
  return request.authUser.id;
}

function dto(user: {
  _id: unknown;
  email: string;
  displayName?: string;
  phone?: string;
  accountType?: string;
  profileImage?: string;
  roles?: string[];
  emailVerifiedAt?: Date;
}) {
  return {
    id: String(user._id),
    email: user.email,
    displayName: user.displayName,
    phone: user.phone,
    accountType: user.accountType,
    profileImage: user.profileImage,
    roles: user.roles ?? ["user"],
    isVerified: Boolean(user.emailVerifiedAt),
  };
}

router.get("/profile", authenticate, async (request, response, next) => {
  try {
    const user = await User.findById(userId(request as AuthenticatedRequest))
      .select("email displayName phone accountType profileImage roles emailVerifiedAt")
      .lean();
    return user
      ? response.json({ user: dto(user) })
      : response.status(404).json({ error: "User not found." });
  } catch (error) {
    return next(error);
  }
});

router.put("/profile", authenticate, async (request, response, next) => {
  try {
    const update = profileSchema.parse(request.body);
    const user = await User.findByIdAndUpdate(
      userId(request as AuthenticatedRequest),
      { $set: update },
      { new: true },
    )
      .select("email displayName phone accountType profileImage roles emailVerifiedAt")
      .lean();
    return user
      ? response.json({ user: dto(user) })
      : response.status(404).json({ error: "User not found." });
  } catch (error) {
    return next(error);
  }
});

router.put("/change-password", authenticate, async (request, response, next) => {
  try {
    const body = passwordSchema.parse(request.body);
    const user = await User.findById(userId(request as AuthenticatedRequest)).select(
      "+passwordHash",
    );
    if (!user?.passwordHash || !(await bcrypt.compare(body.currentPassword, user.passwordHash)))
      return response.status(400).json({ error: "Current password is incorrect." });
    user.passwordHash = await bcrypt.hash(body.newPassword, 12);
    await user.save();
    return response.json({ message: "Password updated." });
  } catch (error) {
    return next(error);
  }
});

export const userRouter = router;
