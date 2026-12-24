import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    updateWeddingSchema
} from "../schemas/wedding.schema.js";

import {
    getWedding,
    updateWedding
} from "../services/wedding.service.js";

import { getAuth } from "../types/auth.js";


export async function getWeddingController(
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

        const wedding = await getWedding(
            weddingId
        );

        if (!wedding) {
            res.status(404).json({
                success: false,
                message: "No se ha encontrado la boda."
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: wedding
        });

    } catch (error) {
        next(error);
    }
}


export async function updateWeddingController(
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

        const validation = updateWeddingSchema.safeParse(
            req.body
        );

        if (!validation.success) {

            res.status(400).json({
                success: false,
                message: "Los datos proporcionados no son válidos.",
                errors: validation.error.flatten().fieldErrors
            });

            return;
        }

        const wedding = await updateWedding(
            weddingId,
            validation.data
        );

        res.status(200).json({
            success: true,
            message: "La configuración de la boda se ha actualizado correctamente.",
            data: wedding
        });

    } catch (error) {
        next(error);
    }
}