import type {
    Request,
    Response,
    NextFunction
} from "express";

import { loginSchema } from "../schemas/auth.schema.js";
import { loginAdmin } from "../services/auth.service.js";
import { success } from "zod";
import { tr } from "zod/locales";

export async function loginController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader("Cache-Control", "no-store");

    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
        res.status(400).json({
            success: false,
            message: "Los datos de acceso no son válidos.",
            errors: validation.error.flatten().fieldErrors
        });
        return;
    }

    try {
        const session = await loginAdmin(validation.data);

        if (!session) {
            res.status(401).json({
                success: false,
                message: "Credenciales incorrectas."
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: session
        });
    } catch (error) {
        next(error);
    }
}