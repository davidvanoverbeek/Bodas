import { prisma } from "../config/database.js";

export async function getWeddingExportData(weddingId: string) {
    return prisma.invitation.findMany({
        where: {
            weddingId
        },
        orderBy: {
            displayName: "asc"
        },
        select: {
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
                            firstName: true,
                            lastName: true,
                            dietaryRequirements: true,
                            isChild: true
                        }
                    }
                }
            }
        }
    });
}