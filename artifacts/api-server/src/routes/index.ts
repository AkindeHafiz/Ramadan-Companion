import { Router, type IRouter } from "express";
import healthRouter from "./health";
import progressRouter from "./progress";
import referralsRouter from "./referrals";

const router: IRouter = Router();

router.use(healthRouter);
router.use(progressRouter);
router.use(referralsRouter);

export default router;
