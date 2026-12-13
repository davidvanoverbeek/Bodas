import { z } from "zod";

const displayNameSchema = z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(120, "El nombre no puede superar los 120 caracteres");

const maxAttendeesSchema = z
    .number()
    .int("El número de plazas debe ser un entero")
    .min(1, "Debe haber al menos una plaza")
    .max(2147483647, "El número de plazas es demasiado elevado");

export const invitationLanguageSchema = z.enum(["es", "nl"]);

export const createInvitationSchema = z.object({
    displayName: displayNameSchema,
    maxAttendees: maxAttendeesSchema.default(1),
    language: invitationLanguageSchema.default("es")
}).strict();

export const updateInvitationSchema = z.object({
    displayName: displayNameSchema.optional(),
    maxAttendees: maxAttendeesSchema.optional(),
    isActive: z.boolean().optional(),
    language: invitationLanguageSchema.optional()
}).strict().refine(
    (data) =>
        data.displayName !== undefined ||
        data.maxAttendees !== undefined ||
        data.isActive !== undefined ||
        data.language !== undefined,
    {
        message: "Debes proporcionar al menos un campo para modificar"
    }
);

export const invitationIdSchema = z.object({
    id: z.string().uuid(
        "El identificador de la invitación no es válido"
    )
});

export type CreateInvitationInput = z.infer<
    typeof createInvitationSchema
>;

export type UpdateInvitationInput = z.infer<
    typeof updateInvitationSchema
>;