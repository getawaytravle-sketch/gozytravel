import { Router, type IRouter } from "express";
import healthRouter from "./health";
import flightsRouter from "./flights";
import hotelsRouter from "./hotels";
import destinationsRouter from "./destinations";
import newsletterRouter from "./newsletter";

const router: IRouter = Router();

router.use(healthRouter);
router.use(flightsRouter);
router.use(hotelsRouter);
router.use(destinationsRouter);
router.use(newsletterRouter);

export default router;
