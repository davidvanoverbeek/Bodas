import { prisma } from "../config/database.js";

export async function getDashboardStats(weddingId: string) {

    const acceptedAttendeeFilter = {
        rsvp: {
            is: {
                status: "ACCEPTED" as const,
                invitation: {
                    is: {
                        weddingId,
                        isActive: true
                    }
                }
            }
        }
    };

    const [
        totalInvitations,
        activeInvitations,
        inactiveInvitations,
        pendingInvitations,
        acceptedInvitations,
        declinedInvitations,
        confirmedAttendees,
        confirmedAdults,
        confirmedChildren,
        capacityResult,
        dietaryResponses
    ] = await Promise.all([

        prisma.invitation.count({
            where: { weddingId }
        }),

        prisma.invitation.count({
            where: {
                weddingId,
                isActive: true
            }
        }),

        prisma.invitation.count({
            where: {
                weddingId,
                isActive: false
            }
        }),

        prisma.invitation.count({
            where: {
                weddingId,
                isActive: true,
                OR: [
                    { rsvp: { is: null } },
                    {
                        rsvp: {
                            is: { status: "PENDING" }
                        }
                    }
                ]
            }
        }),

        prisma.invitation.count({
            where: {
                weddingId,
                isActive: true,
                rsvp: {
                    is: { status: "ACCEPTED" }
                }
            }
        }),

        prisma.invitation.count({
            where: {
                weddingId,
                isActive: true,
                rsvp: {
                    is: { status: "DECLINED" }
                }
            }
        }),

        prisma.attendee.count({
            where: acceptedAttendeeFilter
        }),

        prisma.attendee.count({
            where: {
                ...acceptedAttendeeFilter,
                isChild: false
            }
        }),

        prisma.attendee.count({
            where: {
                ...acceptedAttendeeFilter,
                isChild: true
            }
        }),

        prisma.invitation.aggregate({
            where: {
                weddingId,
                isActive: true
            },
            _sum: {
                maxAttendees: true
            }
        }),

        prisma.attendee.findMany({
            where: {
                ...acceptedAttendeeFilter,
                dietaryRequirements: {
                    not: null
                }
            },
            select: {
                dietaryRequirements: true
            }
        })

    ]);

    const respondedInvitations =
        acceptedInvitations + declinedInvitations;

    const responseRate = activeInvitations === 0
        ? 0
        : Number(
            (
                (respondedInvitations / activeInvitations) * 100
            ).toFixed(1)
        );

    const totalPlaces = capacityResult._sum.maxAttendees ?? 0;

    const remainingPlaces = Math.max(
        totalPlaces - confirmedAttendees,
        0
    );

    // Agrupar respuestas de alergias e intolerancias.
    const dietaryMap = new Map<string, {
        label: string;
        count: number;
    }>();

    for (const attendee of dietaryResponses) {
        const requirement = attendee.dietaryRequirements?.trim();

        if (!requirement) {
            continue;
        }

        const normalized = requirement.toLocaleLowerCase("es");

        const existing = dietaryMap.get(normalized);

        if (existing) {
            existing.count += 1;
        } else {
            dietaryMap.set(normalized, {
                label: requirement,
                count: 1
            });
        }
    }

    const dietarySummary = Array.from(dietaryMap.values())
        .sort((a, b) => b.count - a.count);

    return {
        invitations: {
            total: totalInvitations,
            active: activeInvitations,
            inactive: inactiveInvitations
        },

        rsvp: {
            pending: pendingInvitations,
            accepted: acceptedInvitations,
            declined: declinedInvitations,
            responded: respondedInvitations,
            responseRatePercentage: responseRate
        },

        attendees: {
            confirmed: confirmedAttendees,
            adults: confirmedAdults,
            children: confirmedChildren
        },

        capacity: {
            total: totalPlaces,
            occupied: confirmedAttendees,
            remaining: remainingPlaces
        },

        dietary: {
            totalWithRequirements: dietaryResponses.filter(
                attendee => attendee.dietaryRequirements?.trim()
            ).length,
            summary: dietarySummary
        }
    };
}