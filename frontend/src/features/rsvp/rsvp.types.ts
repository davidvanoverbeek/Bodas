export type RSVPStatus = "PENDING" | "ACCEPTED" | "DECLINED";

export interface PublicAttendee {
    firstName: string;
    lastName: string;
    isChild: boolean;
}

export interface PublicRSVP {
    status: RSVPStatus;
    message: string | null;
    submittedAt: string | null;
    attendees: PublicAttendee[];
}

export interface PublicWedding {
    coupleNames: string;
    weddingDate: string | null;
    venueName: string | null;
    venueAddress: string | null;
}

export interface PublicInvitation {
    displayName: string;
    maxAttendees: number;
    language: InvitationLanguage;
    wedding: PublicWedding;
    rsvp: PublicRSVP | null;
}

export interface PublicInvitationResponse {
    success: boolean;
    data: PublicInvitation;
}

export interface RSVPAttendeeInput {
    firstName: string;
    lastName: string;
    dietaryRequirements?: string;
    isChild: boolean;
}

export type SubmitRSVPInput =
    | {
        status: "ACCEPTED";
        attendees: RSVPAttendeeInput[];
        message?: string;
    }
    | {
        status: "DECLINED";
        message?: string;
    };

export type InvitationLanguage = "es" | "nl";
export interface SubmitRSVPResponse {
    success: boolean;
    message: string;
    data: {
        status: RSVPStatus;
        attendeeCount: number;
        submittedAt: string;
    };
}