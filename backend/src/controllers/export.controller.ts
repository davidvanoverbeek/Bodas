import type {
    Request,
    Response,
    NextFunction
} from "express";

import ExcelJS from "exceljs";

import { getWeddingExportData } from "../services/export.service.js";
import { getAuth } from "../types/auth.js";

function getStatusLabel(status: string | undefined): string {
    switch (status) {
        case "ACCEPTED":
            return "Aceptada";

        case "DECLINED":
            return "Rechazada";

        default:
            return "Pendiente";
    }
}

function csvCell(value: unknown): string {
    let text = value == null
        ? ""
        : value instanceof Date
            ? value.toISOString()
            : String(value);

    if (/^[\u0000-\u0020]*[=+\-@]/.test(text)) {
        text = `'${text}`;
    }

    return `"${text.replace(/"/g, '""')}"`;
}

export async function exportInvitationsCsvController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const weddingId = getAuth(req)?.weddingId;

    if (!weddingId) {
        res.status(401).json({
            success: false,
            message: "No estás autenticado."
        });
        return;
    }

    try {
        const invitations = await getWeddingExportData(weddingId);

        const headers = [
            "Invitación",
            "Plazas máximas",
            "Estado",
            "Asistentes confirmados",
            "Activa",
            "Nombre",
            "Apellidos",
            "Menor",
            "Alergias e intolerancias",
            "Observaciones",
            "Fecha de respuesta"
        ];

        const rows: unknown[][] = [];

        for (const invitation of invitations) {
            const status = invitation.rsvp?.status ?? "PENDING";

            const attendees = status === "ACCEPTED"
                ? invitation.rsvp?.attendees ?? []
                : [];

            const commonData = [
                invitation.displayName,
                invitation.maxAttendees,
                getStatusLabel(status),
                attendees.length,
                invitation.isActive ? "Sí" : "No"
            ];

            if (attendees.length === 0) {
                rows.push([
                    ...commonData,
                    "",
                    "",
                    "",
                    "",
                    invitation.rsvp?.message ?? "",
                    invitation.rsvp?.submittedAt ?? ""
                ]);
            } else {
                for (const attendee of attendees) {
                    rows.push([
                        ...commonData,
                        attendee.firstName,
                        attendee.lastName,
                        attendee.isChild ? "Sí" : "No",
                        attendee.dietaryRequirements ?? "",
                        invitation.rsvp?.message ?? "",
                        invitation.rsvp?.submittedAt ?? ""
                    ]);
                }
            }
        }

        const csvContent = [
            headers,
            ...rows
        ]
            .map(row => row.map(csvCell).join(";"))
            .join("\r\n");

        res.setHeader(
            "Content-Type",
            "text/csv; charset=utf-8"
        );

        res.setHeader(
            "Content-Disposition",
            'attachment; filename="invitaciones.csv"'
        );

        res.setHeader("Cache-Control", "no-store");

        res.status(200).send("\uFEFF" + csvContent);

    } catch (error) {
        next(error);
    }
}

export async function exportInvitationsExcelController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const weddingId = getAuth(req)?.weddingId;

    if (!weddingId) {
        res.status(401).json({
            success: false,
            message: "No estás autenticado."
        });
        return;
    }

    try {
        const invitations = await getWeddingExportData(weddingId);

        const workbook = new ExcelJS.Workbook();

        workbook.creator = "Boda Online";
        workbook.created = new Date();

        const invitationSheet = workbook.addWorksheet("Invitaciones");

        invitationSheet.columns = [
            { header: "Invitación", key: "name", width: 30 },
            { header: "Plazas máximas", key: "max", width: 18 },
            { header: "Estado", key: "status", width: 18 },
            { header: "Confirmados", key: "confirmed", width: 15 },
            { header: "Activa", key: "active", width: 12 },
            { header: "Observaciones", key: "message", width: 45 },
            { header: "Fecha respuesta", key: "date", width: 22 }
        ];

        for (const invitation of invitations) {
            const status = invitation.rsvp?.status ?? "PENDING";

            const confirmed = status === "ACCEPTED"
                ? invitation.rsvp?.attendees.length ?? 0
                : 0;

            invitationSheet.addRow({
                name: invitation.displayName,
                max: invitation.maxAttendees,
                status: getStatusLabel(status),
                confirmed,
                active: invitation.isActive ? "Sí" : "No",
                message: invitation.rsvp?.message ?? "",
                date: invitation.rsvp?.submittedAt ?? null
            });
        }

        const attendeeSheet = workbook.addWorksheet("Asistentes");

        attendeeSheet.columns = [
            { header: "Invitación", key: "invitation", width: 30 },
            { header: "Nombre", key: "firstName", width: 22 },
            { header: "Apellidos", key: "lastName", width: 28 },
            { header: "Menor", key: "child", width: 12 },
            { header: "Alergias e intolerancias", key: "dietary", width: 45 }
        ];

        for (const invitation of invitations) {
            if (invitation.rsvp?.status !== "ACCEPTED") {
                continue;
            }

            for (const attendee of invitation.rsvp.attendees) {
                attendeeSheet.addRow({
                    invitation: invitation.displayName,
                    firstName: attendee.firstName,
                    lastName: attendee.lastName,
                    child: attendee.isChild ? "Sí" : "No",
                    dietary: attendee.dietaryRequirements ?? ""
                });
            }
        }

        for (const sheet of workbook.worksheets) {
            sheet.getRow(1).font = {
                bold: true
            };

            sheet.views = [
                {
                    state: "frozen",
                    ySplit: 1
                }
            ];
        }

        invitationSheet.getColumn("date").numFmt = "dd/mm/yyyy hh:mm";

        const buffer = await workbook.xlsx.writeBuffer();

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            'attachment; filename="invitaciones.xlsx"'
        );

        res.setHeader("Cache-Control", "no-store");

        res.status(200).end(buffer);

    } catch (error) {
        next(error);
    }
}