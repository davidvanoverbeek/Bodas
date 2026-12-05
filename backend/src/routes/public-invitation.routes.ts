import { Router } from "express";

import {
    getPublicInvitationController,
    submitRsvpController
} from "../controllers/rsvp.controller.js";

import {
    publicInvitationRateLimiter
} from "../middlewares/public-rate-limit.middleware.js";

const router = Router();

router.get(
    "/:token",
    publicInvitationRateLimiter,
    getPublicInvitationController
);

router.post(
    "/:token/rsvp",
    publicInvitationRateLimiter,
    submitRsvpController
);

export default router;