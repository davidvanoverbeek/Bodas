import { api } from "../../../services/api";

import type {
    Confirmation,
    ConfirmationsApiResponse
} from "../confirmations.types";

export async function getConfirmations(): Promise<Confirmation[]> {
    const response = await api.get<ConfirmationsApiResponse>(
        "/invitations/responses"
    );

    return response.data.data;
}

export async function exportConfirmations(
    format: "csv" | "xlsx"
): Promise<void> {
    const response = await api.get(
        `/exports/invitations.${format}`,
        {
            responseType: "blob"
        }
    );

    const mimeType = format === "csv"
        ? "text/csv;charset=utf-8"
        : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    const blob = new Blob(
        [response.data],
        { type: mimeType }
    );

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `invitaciones.${format}`;

    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(url);
}