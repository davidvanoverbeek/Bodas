import { api } from "./api";

import type {
    Invitation,
    InvitationLanguage,
    InvitationsApiResponse
} from "../features/invitations/invitation.types";

export interface CreateInvitationInput {
    displayName: string;
    maxAttendees: number;
    language: InvitationLanguage;
}

export interface UpdateInvitationInput {
    displayName?: string;
    maxAttendees?: number;
    isActive?: boolean;
    language?: InvitationLanguage;
}

export interface CreateInvitationResponse {
    success: boolean;
    data: {
        invitation: Invitation;
        token: string;
    };
}

interface InvitationApiResponse {
    success: boolean;
    data: Invitation;
}

interface DeleteInvitationResponse {
    success: boolean;
    message: string;
}

// Obtener todas las invitaciones.
export async function getInvitations(): Promise<Invitation[]> {
    const response = await api.get<InvitationsApiResponse>(
        "/invitations"
    );

    return response.data.data;
}

// Crear una invitación.
export async function createInvitation(
    data: CreateInvitationInput
) {
    const response = await api.post<CreateInvitationResponse>(
        "/invitations",
        data
    );

    return response.data.data;
}

// Modificar una invitación.
export async function updateInvitation(
    id: string,
    data: UpdateInvitationInput
): Promise<Invitation> {
    const response = await api.patch<InvitationApiResponse>(
        `/invitations/${id}`,
        data
    );

    return response.data.data;
}

// Desactivar una invitación.
export async function deactivateInvitation(
    id: string
): Promise<Invitation> {
    const response = await api.delete<InvitationApiResponse>(
        `/invitations/${id}`
    );

    return response.data.data;
}

// Eliminar una invitación.
export async function permanentlyDeleteInvitation(
    id: string
): Promise<DeleteInvitationResponse> {
    const response = await api.delete(
        `/invitations/${id}/permanent`
    );

    return response.data;
}

// Regenerar el enlace de una invitación.
export async function regenerateInvitationLink(
    id: string
): Promise<{
    invitation: Invitation;
    token: string;
}> {
    const response = await api.post<{
        success: boolean;
        data: {
            invitation: Invitation;
            token: string;
        };
    }>(`/invitations/${id}/regenerate-link`);

    return response.data.data;
}