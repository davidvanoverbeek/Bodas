import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    invitationTokenSchema,
    submitRsvpSchema
} from "../schemas/rsvp.schema.js";

import {
    getPublicInvitation,
    submitRsvp,
    PublicInvitationNotFoundError,
    RsvpCapacityError
} from "../services/rsvp.service.js";

export async function getPublicInvitationController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    res.setHeader("Cache-Control", "no-store");

    const validation = invitationTokenSchema.safeParse(req.params);

    if (!validation.success) {
        res.status(404).json({
            success: false,
            message: "Invitación no encontrada."
        });
        return;
    }

    try {
        const invitation = await getPublicInvitation(
            validation.data.token
        );

        if (!invitation) {
            res.status(404).json({
                success: false,
                message: "Invitación no encontrada o no disponible."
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

export async function submitRsvpController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    res.setHeader("Cache-Control", "no-store");

    const tokenValidation = invitationTokenSchema.safeParse(
        req.params
    );

    if (!tokenValidation.success) {
        res.status(404).json({
            success: false,
            message: "Invitación no encontrada."
        });
        return;
    }

    const bodyValidation = submitRsvpSchema.safeParse(
        req.body
    );

    if (!bodyValidation.success) {
        res.status(400).json({
            success: false,
            message: "Los datos de confirmación no son válidos.",
            errors: bodyValidation.error.flatten().fieldErrors
        });
        return;
    }

    try {
        const result = await submitRsvp(
            tokenValidation.data.token,
            bodyValidation.data
        );

        res.status(200).json({
            success: true,
            message: "Tu respuesta se ha guardado correctamente.",
            data: result
        });

    } catch (error) {

        if (error instanceof PublicInvitationNotFoundError) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        if (error instanceof RsvpCapacityError) {
            res.status(409).json({
                success: false,
                message: error.message
            });
            return;
        }

        next(error);
    }
}