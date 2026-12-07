import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { userProgressTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";

const router: IRouter = Router();

function requireUserId(req: Request, res: Response) {
  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Authentication is required." });
    return null;
  }
  return userId;
}

router.get("/progress", async (req, res, next) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  try {
    const [saved] = await db
      .select({ data: userProgressTable.data })
      .from(userProgressTable)
      .where(eq(userProgressTable.userId, userId))
      .limit(1);

    res.json({ data: saved?.data ?? null });
  } catch (error) {
    next(error);
  }
});

router.put("/progress", async (req, res, next) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const data: unknown = req.body?.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    res.status(400).json({ error: "Progress data must be a JSON object." });
    return;
  }

  try {
    await db
      .insert(userProgressTable)
      .values({ userId, data: data as Record<string, unknown> })
      .onConflictDoUpdate({
        target: userProgressTable.userId,
        set: { data: data as Record<string, unknown>, updatedAt: new Date() },
      });

    res.json({ data });
  } catch (error) {
    next(error);
  }
});

export default router;
