import { z } from "zod";

const displayNameSchema = z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(120, "El nombre no puede superar los 120 caracteres");

const maxAttendeesSchema = z
    .number()
    .int("El numero de plazas debe ser un entero")
    .min(1, "Debe haber al menos una plaza")
    .max(2147483647, "El numero de plazas es demasiado elevado");

export const createInviationSchema = z.object({
    displayName: displayNameSchema,
    maxAttendees: maxAttendeesSchema.default(1)
}).strict();

export const updateInvitationSchema = z.object({
    displayName: displayNameSchema,
    maxAttendees: maxAttendeesSchema,
    isActive: z.boolean().optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "Debed proporcionar al menos un campo para modificar"
    }
);

export const invitationIdSchema = z.object({
    id: z.string().uuid("El identificador de la invitacion no es válido")
});

export type CreateInvitationInput = z.infer<
    typeof updateInvitationSchema
>;

export type UpdateInvitationInput = z.infer<
    typeof updateInvitationSchema
>;