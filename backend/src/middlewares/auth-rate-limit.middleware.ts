import { rateLimit } from "express-rate-limit";
import { success } from "zod";

export const loginRateLimiter = rateLimit({
    windowMs: 15 * 60* 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Demasiados intentos. Intentalo de nuevo más tarde."
    }
});