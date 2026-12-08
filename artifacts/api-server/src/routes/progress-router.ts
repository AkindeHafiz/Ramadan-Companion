import { Router, type IRouter, type Request, type Response } from "express";

export interface ProgressRecord {
  data: Record<string, unknown> | null;
  version: number;
}

export interface ProgressStore {
  get(userId: string): Promise<ProgressRecord | null>;
  save(
    userId: string,
    data: Record<string, unknown>,
    version: number,
  ): Promise<ProgressRecord | null>;
}

export interface ProgressSaveInput {
  data: Record<string, unknown>;
  version: number;
}

export interface ProgressValidationSchemas {
  getProgressResponse: {
    parse(input: unknown): { data: Record<string, unknown> | null; version: number };
  };
  saveProgressBody: {
    safeParse(input: unknown):
      | { success: true; data: ProgressSaveInput }
      | { success: false; error: { message: string } };
  };
  saveProgressResponse: {
    parse(input: unknown): ProgressRecord;
  };
}

export interface ProgressRouterDependencies {
  resolveUserId: (req: Request) => string | null;
  store: ProgressStore;
  schemas: ProgressValidationSchemas;
}

function progressConflictResponse(
  data: Record<string, unknown> | null,
  version: number,
): { error: string; data: Record<string, unknown> | null; version: number } {
  if (!Number.isInteger(version) || version < 0) {
    throw new Error("Progress version must be a non-negative integer.");
  }
  return {
    error: "Progress changed on another device. The latest copy is included.",
    data,
    version,
  };
}

function requireUserId(
  req: Request,
  res: Response,
  resolveUserId: ProgressRouterDependencies["resolveUserId"],
) {
  const userId = resolveUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Authentication is required." });
    return null;
  }
  return userId;
}

export function createProgressRouter(
  dependencies: ProgressRouterDependencies,
): IRouter {
  const router: IRouter = Router();

  router.get("/progress", async (req, res, next): Promise<void> => {
    const userId = requireUserId(req, res, dependencies.resolveUserId);
    if (!userId) return;

    try {
      const saved = await dependencies.store.get(userId);
      res.json(
        dependencies.schemas.getProgressResponse.parse({
          data: saved?.data ?? null,
          version: saved?.version ?? 0,
        }),
      );
    } catch (error) {
      next(error);
    }
  });

  router.put("/progress", async (req, res, next): Promise<void> => {
    const userId = requireUserId(req, res, dependencies.resolveUserId);
    if (!userId) return;

    const parsed = dependencies.schemas.saveProgressBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const { data, version } = parsed.data;

    try {
      const saved = await dependencies.store.save(userId, data, version);
      if (saved) {
        res.json(dependencies.schemas.saveProgressResponse.parse(saved));
        return;
      }

      const current = await dependencies.store.get(userId);
      res.status(409).json(
        progressConflictResponse(current?.data ?? null, current?.version ?? 0),
      );
    } catch (error) {
      next(error);
    }
  });

  return router;
}
