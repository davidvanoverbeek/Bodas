export interface Wedding {
    id: string;
    slug: string;
    coupleNames: string;
    weddingDate: string | null;
    venueName: string | null;
    venueAddress: string | null;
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
    weddingDate?: string | null;
    venueName?: string | null;
    venueAddress?: string | null;
}