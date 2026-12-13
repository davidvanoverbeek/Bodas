import { Router } from "express";

import {
    getPublicInvitationController,
    submitRsvpController
} from "../controllers/rsvp.controller.js";

import {
    publicInvitationReadRateLimiter,
    publicInvitationSubmitRateLimiter
} from "../middlewares/public-rate-limit.middleware.js";

const router = Router();

router.get(
    "/:token",
    publicInvitationReadRateLimiter,
    getPublicInvitationController
);

router.post(
    "/:token/rsvp",
    publicInvitationSubmitRateLimiter,
    submitRsvpController
);

export default router;