import { rateLimit } from "express-rate-limit";

export const publicInvitationRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Demasiadas peticiones. Inténtalo más tarde."
    }
});