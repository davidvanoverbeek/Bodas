import type {
    Request,
    Response,
    NextFunction
} from "express";

import jwt, { type JwtPayload } from "jsonwebtoken";

import { prisma } from "../config/database.js";

import {
    getJwtSecret,
    JWT_AUDIENCE,
    JWT_ISSUER
} from "../config/jwt.js";

import { setAuth } from "../types/auth.js";

export async function authenticateAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    const authorization = req.headers.authorization;

    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        res.status(401).json({
            success: false,
            message: "Debes iniciar sesión para acceder a este recurso."
        });
        return;
    }

    try {
        const decoded = jwt.verify(
            match[1],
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
                message: "Token no válido."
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

        const admin = await prisma.admin.findFirst({
            where: {
                id: payload.sub,
                weddingId: payload.weddingId
            },
            select: {
                id: true
            }
        });

        if (!admin) {
            res.status(401).json({
                success: false,
                message: "Tu sesión ya no es válida."
            });
            return;
        }

        setAuth(req, {
            adminId: admin.id,
            weddingId: payload.weddingId
        });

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
                    : "El token no es válido."
            });
            return;
        }

        next(error);
    }
}