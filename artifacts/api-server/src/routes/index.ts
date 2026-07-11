import { Router, type IRouter } from "express";
import healthRouter from "./health";
import compoundsRouter from "./compounds";
import playbookRouter from "./playbook";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/compounds", compoundsRouter);
router.use("/playbook", playbookRouter);
router.use("/stats", statsRouter);

export default router;
