import { clerkClient, getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { referralLinksTable, verifiedReferralsTable } from "@workspace/db/schema";
import { count, eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { Router, type IRouter } from "express";

const router: IRouter = Router();
const referralCodePattern = /^[A-Za-z0-9_-]{8,32}$/;

async function getOrCreateReferralCode(inviterId: string): Promise<string> {
  const [existing] = await db
    .select({ code: referralLinksTable.code })
    .from(referralLinksTable)
    .where(eq(referralLinksTable.inviterId, inviterId))
    .limit(1);
  if (existing) return existing.code;

  // A unique constraint protects concurrent requests; retries cover a rare code collision.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const code = randomBytes(9).toString("base64url");
    await db
      .insert(referralLinksTable)
      .values({ inviterId, code })
      .onConflictDoNothing();

    const [created] = await db
      .select({ code: referralLinksTable.code })
      .from(referralLinksTable)
      .where(eq(referralLinksTable.inviterId, inviterId))
      .limit(1);
    if (created) return created.code;
  }
  throw new Error("Could not create a unique referral code.");
}

router.get("/referrals", async (req, res, next) => {
  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Authentication is required." });
    return;
  }

  try {
    const user = await clerkClient.users.getUser(userId);
    const emailVerified = user.emailAddresses.some(
      (email) => email.verification?.status === "verified",
    );

    // Attribution is accepted only from Clerk user metadata and only after verification.
    // The invited-user primary key makes repeated requests safe and awards at most once.
    const rawCode = user.unsafeMetadata.referralCode;
    if (emailVerified && typeof rawCode === "string" && referralCodePattern.test(rawCode)) {
      const [referrer] = await db
        .select({
          inviterId: referralLinksTable.inviterId,
          createdAt: referralLinksTable.createdAt,
        })
        .from(referralLinksTable)
        .where(eq(referralLinksTable.code, rawCode))
        .limit(1);

      if (
        referrer &&
        referrer.inviterId !== userId &&
        user.createdAt >= referrer.createdAt.getTime()
      ) {
        await db
          .insert(verifiedReferralsTable)
          .values({ invitedUserId: userId, inviterId: referrer.inviterId })
          .onConflictDoNothing();
      }
    }

    const referralCode = await getOrCreateReferralCode(userId);
    const [{ value: referralCount }] = await db
      .select({ value: count() })
      .from(verifiedReferralsTable)
      .where(eq(verifiedReferralsTable.inviterId, userId));

    res.json({
      referralCode,
      referralCount,
      badgeEarned: referralCount > 0,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
