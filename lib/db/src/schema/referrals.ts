import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

/** One permanent share code per inviter. */
export const referralLinksTable = pgTable("referral_links", {
  inviterId: text("inviter_id").primaryKey(),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One verified attribution per new account; the primary key makes it idempotent. */
export const verifiedReferralsTable = pgTable("verified_referrals", {
  invitedUserId: text("invited_user_id").primaryKey(),
  inviterId: text("inviter_id").notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }).notNull().defaultNow(),
});
