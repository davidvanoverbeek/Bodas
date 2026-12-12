import { api } from "./api";

import type {
    PublicInvitationResponse,
    PublicInvitation,
    SubmitRSVPInput,
    SubmitRSVPResponse
} from "../features/rsvp/rsvp.types";

// Consultar invitación pública.
export async function getPublicInvitation(
    token: string
): Promise<PublicInvitation> {

    const response = await api.get<PublicInvitationResponse>(
        `/public/invitations/${encodeURIComponent(token)}`
    );

    return response.data.data;
}

// Enviar confirmación de asistencia.
export async function submitPublicRSVP(
    token: string,
    data: SubmitRSVPInput
): Promise<SubmitRSVPResponse> {

    const response = await api.post<SubmitRSVPResponse>(
        `/public/invitations/${encodeURIComponent(token)}/rsvp`,
        data
    );

    return response.data;
}