import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    createInvitationSchema,
    updateInvitationSchema,
    invitationIdSchema
} from "../schemas/invitation.schema.js";

import {
    createInvitation,
    getInvitations,
    getInvitationById,
    updateInvitation,
    deactivateInvitation,
    InvitationCapacityError,
    permanentlyDeleteInvitation,
    regenerateInvitationToken
} from "../services/invitation.service.js";

import { getAuth } from "../types/auth.js";


export async function createInvitationController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const weddingId = getAuth(req)?.weddingId;

    if (!weddingId) {
        res.status(401).json({
            success: false,
            message: "No estas autenticado."
        });
        return;
    }

    const validation = createInvitationSchema.safeParse(req.body);

    if (!validation.success) {
        res.status(400).json({
            success: false,
            message: "Los datos de la invitacion no son validos.",
            errors: validation.error.flatten().fieldErrors
        });
        return;
    }

    try {
        const result = await createInvitation(
            weddingId,
            validation.data
        );

        res.status(201).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
}


export async function getInvitationsController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const weddingId = getAuth(req)?.weddingId;

    if (!weddingId) {
        res.status(401).json({
            success: false,
            message: "No estas autenticado."
        });
        return;
    }

    try {
        const invitations = await getInvitations(weddingId);

        res.status(200).json({
            success: true,
            data: invitations
        });
    } catch (error) {
        next(error);
    }
}


export async function getInvitationController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const weddingId = getAuth(req)?.weddingId;

    if (!weddingId) {
        res.status(401).json({
            success: false,
            message: "No estas autenticado."
        });
        return;
    }

    const validation = invitationIdSchema.safeParse(req.params);

    if (!validation.success) {
        res.status(400).json({
            success: false,
            message: "El identificador no es válido."
        });
        return;
    }

    try {
        const invitation = await getInvitationById(
            weddingId,
            validation.data.id
        );

        if (!invitation) {
            res.status(404).json({
                success: false,
                message: "No se ha encontrado la invitación."
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: invitation
        });
    } catch (error) {
        next(error);
    }
}


export async function updateInvitationController(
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

    const idValidation = invitationIdSchema.safeParse(req.params);
    const bodyValidation = updateInvitationSchema.safeParse(req.body);

    if (!idValidation.success || !bodyValidation.success) {
        res.status(400).json({
            success: false,
            message: "Los datos proporcionados no son válidos.",
            errors: {
                params: idValidation.success
                    ? undefined
                    : idValidation.error.flatten().fieldErrors,
                body: bodyValidation.success
                    ? undefined
                    : bodyValidation.error.flatten().fieldErrors
            }
        });
        return;
    }

    try {
        const invitation = await updateInvitation(
            weddingId,
            idValidation.data.id,
            bodyValidation.data
        );

        if (!invitation) {
            res.status(404).json({
                success: false,
                message: "No se ha encontrado la invitación."
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: invitation
        });
    } catch (error) {
        if (error instanceof InvitationCapacityError) {
            res.status(409).json({
                success: false,
                message: error.message
            });
            return;
        }

        next(error);
    }
}


export async function deactivateInvitationController(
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

    const validation = invitationIdSchema.safeParse(req.params);

    if (!validation.success) {
        res.status(400).json({
            success: false,
            message: "El identificador no es válido."
        });
        return;
    }

    try {
        const invitation = await deactivateInvitation(
            weddingId,
            validation.data.id
        );

        if (!invitation) {
            res.status(404).json({
                success: false,
                message: "No se ha encontrado la invitación."
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Invitación desactivada correctamente.",
            data: invitation
        });
    } catch (error) {
        next(error);
    }
}


export async function regenerateInvitationTokenController(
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

    const validation = invitationIdSchema.safeParse(req.params);

    if (!validation.success) {
        res.status(400).json({
            success: false,
            message: "El identificador no es válido."
        });
        return;
    }

    try {
        const result = await regenerateInvitationToken(
            weddingId,
            validation.data.id
        );

        if (!result) {
            res.status(404).json({
                success: false,
                message: "No se ha encontrado la invitación."
            });
            return;
        }

        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({
            success: true,
            message: "Se ha generado un nuevo enlace.",
            data: result
        });
    } catch (error) {
        next(error);
    }
}


export async function permanentlyDeleteInvitationController(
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

    const validation = invitationIdSchema.safeParse(req.params);

    if (!validation.success) {
        res.status(400).json({
            success: false,
            message: "El identificador no es válido."
        });
        return;
    }

    try {
        const deleted = await permanentlyDeleteInvitation(
            weddingId,
            validation.data.id
        );

        if (!deleted) {
            res.status(404).json({
                success: false,
                message: "No se ha encontrado la invitación."
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Invitación eliminada definitivamente."
        });
    } catch (error) {
        next(error);
    }
}