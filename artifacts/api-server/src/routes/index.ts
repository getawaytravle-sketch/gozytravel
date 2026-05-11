import { Router, type IRouter } from "express";
import healthRouter from "./health";
import flightsRouter from "./flights";
import hotelsRouter from "./hotels";
import destinationsRouter from "./destinations";
import newsletterRouter from "./newsletter";
import weatherRouter from "./weather";
import contactRouter from "./contact";
import adminRouter from "./admin";
import analyticsRouter from "./analytics";
import reviewsRouter from "./reviews";

const router: IRouter = Router();

router.use(healthRouter);
router.use(flightsRouter);
router.use(hotelsRouter);
router.use(destinationsRouter);
router.use(newsletterRouter);
router.use(weatherRouter);
router.use(contactRouter);
router.use(adminRouter);
router.use(analyticsRouter);
router.use(reviewsRouter);

export default router;
