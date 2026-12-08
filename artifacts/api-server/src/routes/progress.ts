import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { userProgressTable } from "@workspace/db/schema";
import {
  GetProgressResponse,
  SaveProgressBody,
  SaveProgressResponse,
} from "@workspace/api-zod";
import { and, eq, sql } from "drizzle-orm";
import type { Request } from "express";
import { createProgressRouter, type ProgressStore } from "./progress-router";

const databaseProgressStore: ProgressStore = {
  async get(userId) {
    const [saved] = await db
      .select({ data: userProgressTable.data, version: userProgressTable.version })
      .from(userProgressTable)
      .where(eq(userProgressTable.userId, userId))
      .limit(1);
    return saved ?? null;
  },
  async save(userId, data, version) {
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
    return saved ?? null;
  },
};

export default createProgressRouter({
  resolveUserId: (req) => getAuth(req).userId,
  store: databaseProgressStore,
  schemas: {
    getProgressResponse: GetProgressResponse,
    saveProgressBody: SaveProgressBody,
    saveProgressResponse: SaveProgressResponse,
  },
});
