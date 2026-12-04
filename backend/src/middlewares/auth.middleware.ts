import type {
    Request,
    Response,
    NextFunction
} from "express";

import jwt, { type JwtPayload } from "jsonwebtoken";

import {
    getJwtSecret,
    JWT_AUDIENCE,
    JWT_ISSUER,
} from "../config/jwt.js";

export function authenticateAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const authorization = req.headers.authorization;
    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        res.status(401).json({
            success: false,
            message: "debes iniciar sesión para acceder a este recurso."
        });
        return;
    }

    const token = match[1];

    try {
        const decoded = jwt.verify(
            token,
            getJwtSecret(),
            {
                algorithms: ["HS256"],
                issuer: JWT_ISSUER,
                audience: JWT_AUDIENCE
            }
        );

        if (typeof decoded === "string") {
            res.status(401).json({
                success: false,
                message: "Token no valido."
            });
            return;
        }

        const payload = decoded as JwtPayload & {
            weddingId?: unknown;
        };

        if (
            typeof payload.sub !== "string" ||
            typeof payload.weddingId !== "string"
        ) {
            res.status(401).json({
                success: false,
                message: "El token no contiene los datos necesarios."
            });
            return;
        }

        req.auth = {
            adminId: payload.sub,
            weddinId: payload.weddingId
        };

        next();
    } catch (error) {
        if (
            error instanceof jwt.TokenExpiredError ||
            error instanceof jwt.JsonWebTokenError
        ) {
            res.status(401).json({
                success: false,
                message: error instanceof jwt.TokenExpiredError
                    ? "Tu sesión ha caducado. Inicia sesión de nuevo."
                    : "El token no es válido"
            });
            return;
        }

        next(error);
    }
}