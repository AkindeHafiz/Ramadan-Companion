import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { userProgressTable } from "@workspace/db/schema";
import {
  GetProgressResponse,
  type ProgressConflict,
  SaveProgressBody,
  SaveProgressResponse,
} from "@workspace/api-zod";
import { and, eq, sql } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";

const router: IRouter = Router();

function progressConflictResponse(
  data: Record<string, unknown> | null,
  version: number,
): ProgressConflict {
  if (!Number.isInteger(version) || version < 0) {
    throw new Error("Progress version must be a non-negative integer.");
  }
  return {
    error: "Progress changed on another device. The latest copy is included.",
    data,
    version,
  };
}

function requireUserId(req: Request, res: Response) {
  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Authentication is required." });
    return null;
  }
  return userId;
}

router.get("/progress", async (req, res, next): Promise<void> => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  try {
    const [saved] = await db
      .select({ data: userProgressTable.data, version: userProgressTable.version })
      .from(userProgressTable)
      .where(eq(userProgressTable.userId, userId))
      .limit(1);

    res.json(
      GetProgressResponse.parse({
        data: saved?.data ?? null,
        version: saved?.version ?? 0,
      }),
    );
  } catch (error) {
    next(error);
  }
});

router.put("/progress", async (req, res, next): Promise<void> => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const parsed = SaveProgressBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { data, version } = parsed.data;

  try {
    const [saved] =
      version === 0
        ? await db
            .insert(userProgressTable)
            .values({ userId, data, version: 1 })
            .onConflictDoUpdate({
              target: userProgressTable.userId,
              set: {
                data,
                version: sql`${userProgressTable.version} + 1`,
                updatedAt: new Date(),
              },
              setWhere: eq(userProgressTable.version, version),
            })
            .returning({ data: userProgressTable.data, version: userProgressTable.version })
        : await db
            .update(userProgressTable)
            .set({
              data,
              version: sql`${userProgressTable.version} + 1`,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(userProgressTable.userId, userId),
                eq(userProgressTable.version, version),
              ),
            )
            .returning({ data: userProgressTable.data, version: userProgressTable.version });

    if (saved) {
      res.json(SaveProgressResponse.parse(saved));
      return;
    }

    const [current] = await db
      .select({ data: userProgressTable.data, version: userProgressTable.version })
      .from(userProgressTable)
      .where(eq(userProgressTable.userId, userId))
      .limit(1);
    res.status(409).json(
      progressConflictResponse(current?.data ?? null, current?.version ?? 0),
    );
  } catch (error) {
    next(error);
  }
});

export default router;
