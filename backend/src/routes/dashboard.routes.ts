import { Router } from "express";

import { authenticateAdmin } from "../middlewares/auth.middleware.js";

import {
    getDashboardStatsController
} from "../controllers/dashboard.controller.js";

const router = Router();

router.use(authenticateAdmin);

router.get(
    "/stats",
    getDashboardStatsController
);

export default router;