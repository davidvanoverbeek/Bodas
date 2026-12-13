export interface Wedding {
    id: string;
    slug: string;
    coupleNames: string;

    // Campos antiguos (compatibilidad)
    weddingDate: string | null;
    venueName: string | null;
    venueAddress: string | null;

    // Ceremonia
    ceremonyDate: string | null;
    ceremonyTime: string | null;
    ceremonyVenueName: string | null;
    ceremonyVenueAddress: string | null;

    // Celebración
    receptionDate: string | null;
    receptionTime: string | null;
    receptionVenueName: string | null;
    receptionVenueAddress: string | null;

    // Configuración de la invitación
    rsvpDeadline: string | null;
    invitationMessage: string | null;

    createdAt: string;
    updatedAt: string;
}

export interface WeddingResponse {
    success: boolean;
    data: Wedding;
    message?: string;
}

export interface UpdateWeddingInput {
    coupleNames?: string;

    // Campos antiguos
    weddingDate?: string | null;
    venueName?: string | null;
    venueAddress?: string | null;

    // Ceremonia
    ceremonyDate?: string | null;
    ceremonyTime?: string | null;
    ceremonyVenueName?: string | null;
    ceremonyVenueAddress?: string | null;

    // Celebración
    receptionDate?: string | null;
    receptionTime?: string | null;
    receptionVenueName?: string | null;
    receptionVenueAddress?: string | null;

    // Invitación
    rsvpDeadline?: string | null;
    invitationMessage?: string | null;
}