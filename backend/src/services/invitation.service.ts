import { prisma } from "../config/database.js";

import {
    createInvitationToken,
    decryptInvitationToken
} from "../utils/invitation-token.js";

import type {
    CreateInvitationInput,
    UpdateInvitationInput
} from "../schemas/invitation.schema.js";

const invitationAdminSelect = {
    id: true,
    weddingId: true,
    displayName: true,
    maxAttendees: true,
    language: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
    rsvp: {
        select: {
            status: true,
            submittedAt: true,
            _count: {
                select: {
                    attendees: true
                }
            }
        }
    }
} as const;

export class InvitationCapacityError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "InvitationCapacityError";
    }
}

export async function createInvitation(
    weddingId: string,
    data: CreateInvitationInput
) {
    const { token, tokenHash, tokenEncrypted } =
        createInvitationToken();

    const invitation = await prisma.invitation.create({
        data: {
            weddingId,
            displayName: data.displayName,
            maxAttendees: data.maxAttendees,
            language: data.language,
            tokenHash,
            tokenEncrypted
        },
        select: invitationAdminSelect
    });

    return {
        invitation,
        token
    };
}

export async function getInvitations(weddingId: string) {
    return prisma.invitation.findMany({
        where: {
            weddingId
        },
        select: invitationAdminSelect,
        orderBy: {
            createdAt: "desc"
        }
    });
}

export async function getInvitationById(
    weddingId: string,
    invitationId: string
) {
    return prisma.invitation.findFirst({
        where: {
            id: invitationId,
            weddingId
        },
        select: invitationAdminSelect
    });
}

export async function getInvitationToken(
    weddingId: string,
    invitationId: string
) {
    const invitation = await prisma.invitation.findFirst({
        where: {
            id: invitationId,
            weddingId
        },
        select: {
            tokenEncrypted: true
        }
    });

    if (!invitation?.tokenEncrypted) {
        return null;
    }

    return decryptInvitationToken(invitation.tokenEncrypted);
}

export async function updateInvitation(
    weddingId: string,
    invitationId: string,
    data: UpdateInvitationInput
) {
    const currentInvitation = await prisma.invitation.findFirst({
        where: {
            id: invitationId,
            weddingId
        },
        select: {
            rsvp: {
                select: {
                    status: true,
                    _count: {
                        select: {
                            attendees: true
                        }
                    }
                }
            }
        }
    });

    if (!currentInvitation) {
        return null;
    }

    if (data.maxAttendees !== undefined) {
        const confirmedAttendees =
            currentInvitation.rsvp?.status === "ACCEPTED"
                ? currentInvitation.rsvp._count.attendees
                : 0;

        if (data.maxAttendees < confirmedAttendees) {
            throw new InvitationCapacityError(
                `No puedes establecer menos de ${confirmedAttendees} plazas: ya hay asistentes confirmados.`
            );
        }
    }

    const result = await prisma.invitation.updateMany({
        where: {
            id: invitationId,
            weddingId
        },
        data
    });

    if (result.count === 0) {
        return null;
    }

    return getInvitationById(weddingId, invitationId);
}

export async function deactivateInvitation(
    weddingId: string,
    invitationId: string
) {
    const result = await prisma.invitation.updateMany({
        where: {
            id: invitationId,
            weddingId
        },
        data: {
            isActive: false
        }
    });

    if (result.count === 0) {
        return null;
    }

    return getInvitationById(weddingId, invitationId);
}

export async function regenerateInvitationToken(
    weddingId: string,
    invitationId: string
) {
    const { token, tokenHash, tokenEncrypted } =
        createInvitationToken();

    const result = await prisma.invitation.updateMany({
        where: {
            id: invitationId,
            weddingId
        },
        data: {
            tokenHash,
            tokenEncrypted
        }
    });

    if (result.count === 0) {
        return null;
    }

    const invitation = await getInvitationById(
        weddingId,
        invitationId
    );

    if (!invitation) {
        return null;
    }

    return {
        invitation,
        token
    };
}

export async function permanentlyDeleteInvitation(
    weddingId: string,
    invitationId: string
) {
    const result = await prisma.invitation.deleteMany({
        where: {
            id: invitationId,
            weddingId
        }
    });

    return result.count > 0;
}