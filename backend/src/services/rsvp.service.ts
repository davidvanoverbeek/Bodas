import { prisma } from "../config/database.js";
import { hashInvitationToken } from "../utils/invitation-token.js";

import type { SubmitRsvpInput } from "../schemas/rsvp.schema.js";

export class PublicInvitationNotFoundError extends Error {
    constructor() {
        super("La invitación no existe o ya no está disponible.");
        this.name = "PublicInvitationNotFoundError";
    }
}

export class RsvpCapacityError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "RsvpCapacityError";
    }
}

export async function getPublicInvitation(token: string) {
    const tokenHash = hashInvitationToken(token);

    const invitation = await prisma.invitation.findFirst({
        where: {
            tokenHash,
            isActive: true
        },
        select: {
            displayName: true,
            maxAttendees: true,
            language: true,
            wedding: {
                select: {
                    coupleNames: true,

                    // Campos antiguos.
                    weddingDate: true,
                    venueName: true,
                    venueAddress: true,

                    // Ceremonia.
                    ceremonyDate: true,
                    ceremonyTime: true,
                    ceremonyVenueName: true,
                    ceremonyVenueAddress: true,

                    // Celebración.
                    receptionDate: true,
                    receptionTime: true,
                    receptionVenueName: true,
                    receptionVenueAddress: true,

                    // Información adicional.
                    rsvpDeadline: true,
                    invitationMessage: true
                }
            },
            rsvp: {
                select: {
                    status: true,
                    message: true,
                    submittedAt: true,
                    attendees: {
                        select: {
                            firstName: true,
                            lastName: true,
                            isChild: true
                        }
                    }
                }
            }
        }
    });

    return invitation;
}

export async function submitRsvp(
    token: string,
    data: SubmitRsvpInput
) {
    const tokenHash = hashInvitationToken(token);
    const attendees = data.status === "ACCEPTED"
        ? data.attendees.map((attendee) => ({
            firstName: attendee.firstName,
            lastName: attendee.lastName,
            dietaryRequirements: attendee.dietaryRequirements ?? null,
            isChild: attendee.isChild
        }))
        : [];

    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await prisma.$transaction(
                async (tx) => {
                    const invitation = await tx.invitation.findUnique({
                        where: {
                            tokenHash
                        },
                        select: {
                            id: true,
                            maxAttendees: true,
                            isActive: true
                        }
                    });

                    if (!invitation || !invitation.isActive) {
                        throw new PublicInvitationNotFoundError();
                    }

                    if (attendees.length > invitation.maxAttendees) {
                        throw new RsvpCapacityError(
                            `Esta invitación dispone de un máximo de ${invitation.maxAttendees} plazas.`
                        );
                    }

                    const submittedAt = new Date();

                    const rsvp = await tx.rSVP.upsert({
                        where: {
                            invitationId: invitation.id
                        },

                        create: {
                            invitationId: invitation.id,
                            status: data.status,
                            message: data.message ?? null,
                            submittedAt,

                            ...(attendees.length > 0
                                ? {
                                    attendees: {
                                        create: attendees
                                    }
                                }
                                : {})
                        },

                        update: {
                            status: data.status,
                            message: data.message ?? null,
                            submittedAt,

                            attendees: {
                                deleteMany: {},

                                ...(attendees.length > 0
                                    ? {
                                        create: attendees
                                    }
                                    : {})
                            }
                        },

                        select: {
                            status: true,
                            submittedAt: true
                        }
                    });

                    return {
                        status: rsvp.status,
                        attendeeCount: attendees.length,
                        submittedAt: rsvp.submittedAt
                    };
                },
                {
                    isolationLevel: "Serializable",
                    maxWait: 10000,
                    timeout: 20000
                }
            );

        } catch (error) {

            const errorCode =
                typeof error === "object" &&
                error !== null &&
                "code" in error
                    ? error.code
                    : undefined;

            if (errorCode === "P2034" && attempt < maxRetries) {
                await new Promise((resolve) =>
                    setTimeout(resolve, 100 * attempt)
                );

                continue;
            }

            throw error;
        }
    }

    throw new Error(
        "No se pudo completar la confirmación de asistencia."
    );
}

export async function getAdminRsvpResponses(weddingId: string) {
    return prisma.invitation.findMany({
        where: {
            weddingId
        },
        select: {
            id: true,
            displayName: true,
            maxAttendees: true,
            isActive: true,

            rsvp: {
                select: {
                    status: true,
                    message: true,
                    submittedAt: true,

                    attendees: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            dietaryRequirements: true,
                            isChild: true
                        },
                        orderBy: {
                            createdAt: "asc"
                        }
                    }
                }
            }
        },
        orderBy: {
            displayName: "asc"
        }
    });
}