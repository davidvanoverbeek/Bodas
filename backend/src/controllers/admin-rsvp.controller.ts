import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    getAdminRsvpResponses
} from "../services/rsvp.service.js";

import { getAuth } from "../types/auth.js";

export async function getAdminRsvpResponsesController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const weddingId = getAuth(req)?.weddingId;

    if (!weddingId) {
        res.status(401).json({
            success: false,
            message: "No estás autenticado."
        });
        return;
    }

    try {
        res.setHeader("Cache-Control", "no-store");

        const responses = await getAdminRsvpResponses(weddingId);

        res.status(200).json({
            success: true,
            data: responses
        });
    } catch (error) {
        next(error);
    }
}