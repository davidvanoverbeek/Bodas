import { prisma } from "../config/database.js";

import type {
    UpdateWeddingInput
} from "../schemas/wedding.schema.js";


export async function getWedding(weddingId: string) {

    return prisma.wedding.findUnique({
        where: {
            id: weddingId
        },
        select: {
            id: true,
            slug: true,
            coupleNames: true,
            weddingDate: true,
            venueName: true,
            venueAddress: true,
            createdAt: true,
            updatedAt: true
        }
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
            : {})
    };

    return prisma.wedding.update({
        where: {
            id: weddingId
        },
        data: updateData,
        select: {
            id: true,
            slug: true,
            coupleNames: true,
            weddingDate: true,
            venueName: true,
            venueAddress: true,
            createdAt: true,
            updatedAt: true
        }
    });
}