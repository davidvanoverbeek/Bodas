import type {
    Request,
    Response,
    NextFunction
} from "express";

import { loginSchema } from "../schemas/auth.schema.js";
import { loginAdmin } from "../services/auth.service.js";
import { prisma } from "../config/database.js";
import { getAuth } from "../types/auth.js";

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

export async function getCurrentAdminController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const auth = getAuth(req);

        if (!auth) {
            res.status(401).json({
                success: false,
                message: "No estas autenticado"
            });
            return;
        }

        const admin = await prisma.admin.findFirst({
            where: {
                id: auth.adminId,
                weddingId: auth.weddingId
            },
            select: {
                id: true,
                email: true,
                wedding: {
                    select: {
                        id: true,
                        slug: true,
                        coupleNames: true
                    }
                }
            }
        });

        if (!admin) {
            res.status(401).json({
                success: false,
                message: "La sesion ya no es válida."
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: {
                admin: {
                    id: admin.id,
                    email: admin.email
                },
                wedding: admin.wedding
            }
        });
    } catch (error) {
        next(error);
    }
}