import type {
    Request,
    Response,
    NextFunction
} from "express";

import { getDashboardStats } from "../services/dashboard.service.js";
import { getAuth } from "../types/auth.js";

export async function getDashboardStatsController(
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
        const stats = await getDashboardStats(weddingId);

        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({
            success: true,
            data: stats
        });

    } catch (error) {
        next(error);
    }
}