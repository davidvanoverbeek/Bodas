export type RSVPStatus = "PENDING" | "ACCEPTED" | "DECLINED";

export type InvitationLanguage = "es" | "nl";

export interface Invitation {
    id: string;
    weddingId: string;
    displayName: string;
    maxAttendees: number;
    language: InvitationLanguage;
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