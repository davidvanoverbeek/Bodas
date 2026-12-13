import { rateLimit } from "express-rate-limit";

const rateLimitMessage = {
    success: false,
    message: "Demasiadas peticiones. Inténtalo más tarde."
};

export const publicInvitationReadRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: rateLimitMessage
});

export const publicInvitationSubmitRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: rateLimitMessage
});