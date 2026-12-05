import { Router } from "express";

import { 
    loginController,
    getCurrentAdminController
} from "../controllers/auth.controller.js";

import { authenticateAdmin } from "../middlewares/auth.middleware.js";
import { loginRateLimiter } from "../middlewares/auth-rate-limit.middleware.js";

const router = Router();

router.post(
    "/login",
    loginRateLimiter,
    loginController
);

router.get(
    "/me",
    authenticateAdmin,
    getCurrentAdminController
);

export default router;