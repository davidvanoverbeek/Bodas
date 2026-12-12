export type RSVPStatus = "PENDING" | "ACCEPTED" | "DECLINED";

export interface Invitation {
    id: string;
    weddingId: string;
    displayName: string;
    maxAttendees: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;

    rsvp: {
        status: RSVPStatus;
        submittedAt: string | null;
        _count: {
            attendees: number;
        };
    } | null;
}

export interface InvitationsApiResponse {
    success: boolean;
    data: Invitation[];
}