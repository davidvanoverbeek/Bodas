import { Router } from "express";

import { loginController } from "../controllers/auth.controller.js";
import { loginRateLimiter } from "../middlewares/auth-rate-limit.middleware.js";

const router = Router();

router.post(
    "/login",
    loginRateLimiter,
    loginController
);

export default router;