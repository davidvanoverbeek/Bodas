import { prisma } from "../config/database.js";

export async function getDashboardStats(weddingId: string) {

    const [
        totalInvitations,
        activeInvitations,
        inactiveInvitations,
        pendingInvitations,
        acceptedInvitations,
        declinedInvitations,
        confirmedAttendees
    ] = await Promise.all([
        prisma.invitation.count({
            where: {
                weddingId
            }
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
                    {
                        rsvp: {
                            is: null
                        }
                    },
                    {
                        rsvp: {
                            is: {
                                status: "PENDING"
                            }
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
                    is: {
                        status: "ACCEPTED"
                    }
                }
            }
        }),

        prisma.invitation.count({
            where: {
                weddingId,
                isActive: true,
                rsvp: {
                    is: {
                        status: "DECLINED"
                    }
                }
            }
        }),

        prisma.attendee.count({
            where: {
                rsvp: {
                    is: {
                        status: "ACCEPTED",
                        invitation: {
                            is: {
                                weddingId,
                                isActive: true
                            }
                        }
                    }
                }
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
            confirmed: confirmedAttendees
        }
    };
}