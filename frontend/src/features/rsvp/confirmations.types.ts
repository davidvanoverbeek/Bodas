export type ConfirmationStatus =
    | "PENDING"
    | "ACCEPTED"
    | "DECLINED";

export interface ConfirmationAttendee {
    id: string;
    firstName: string;
    lastName: string;
    dietaryRequirements: string | null;
    isChild: boolean;
}

export interface Confirmation {
    id: string;
    displayName: string;
    maxAttendees: number;
    isActive: boolean;
    rsvp: {
        status: ConfirmationStatus;
        message: string | null;
        submittedAt: string | null;
        attendees: ConfirmationAttendee[];
    } | null;
}

export interface ConfirmationsApiResponse {
    success: boolean;
    data: Confirmation[];
}