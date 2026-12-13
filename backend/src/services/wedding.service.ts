import { prisma } from "../config/database.js";

import type {
    UpdateWeddingInput
} from "../schemas/wedding.schema.js";


const weddingSelect = {
    id: true,
    slug: true,
    coupleNames: true,

    // Campos antiguos
    weddingDate: true,
    venueName: true,
    venueAddress: true,

    // Ceremonia
    ceremonyDate: true,
    ceremonyTime: true,
    ceremonyVenueName: true,
    ceremonyVenueAddress: true,

    // Celebración
    receptionDate: true,
    receptionTime: true,
    receptionVenueName: true,
    receptionVenueAddress: true,

    // Invitación
    rsvpDeadline: true,
    invitationMessage: true,

    createdAt: true,
    updatedAt: true
};


export async function getWedding(weddingId: string) {

    return prisma.wedding.findUnique({
        where: {
            id: weddingId
        },
        select: weddingSelect
    });
}


export async function updateWedding(
    weddingId: string,
    data: UpdateWeddingInput
) {

    const updateData = {
        ...data,

        ...(data.weddingDate !== undefined
            ? {
                weddingDate: data.weddingDate === null
                    ? null
                    : new Date(data.weddingDate)
            }
            : {}),

        ...(data.ceremonyDate !== undefined
            ? {
                ceremonyDate: data.ceremonyDate === null
                    ? null
                    : new Date(data.ceremonyDate)
            }
            : {}),

        ...(data.receptionDate !== undefined
            ? {
                receptionDate: data.receptionDate === null
                    ? null
                    : new Date(data.receptionDate)
            }
            : {}),

        ...(data.rsvpDeadline !== undefined
            ? {
                rsvpDeadline: data.rsvpDeadline === null
                    ? null
                    : new Date(data.rsvpDeadline)
            }
            : {})
    };

    return prisma.wedding.update({
        where: {
            id: weddingId
        },
        data: updateData,
        select: weddingSelect
    });
}