import { z } from "zod";

const attendeeSchema = z.object({
    firstName: z
        .string()
        .trim()
        .min(1, "El nombre es obligatorio")
        .max(80, "El nombre es demasiado largo"),

    lastName: z
        .string()
        .trim()
        .min(1, "Los apellidos son obligatorios")
        .max(120, "Los apellidos son demasiado largos"),

    dietaryRequirements: z
        .string()
        .trim()
        .max(500, "Las alergias o intolerancias son demasiado largas")
        .optional(),

    isChild: z.boolean().default(false)
}).strict();

const messageSchema = z
    .string()
    .trim()
    .max(1000, "Las observaciones no pueden superar los 1000 caracteres")
    .optional();

export const invitationTokenSchema = z.object({
    token: z
        .string()
        .regex(
            /^[A-Za-z0-9_-]{43}$/,
            "El enlace de invitación no es válido"
        )
});

export const submitRsvpSchema = z.discriminatedUnion("status", [

    z.object({
        status: z.literal("ACCEPTED"),

        attendees: z
            .array(attendeeSchema)
            .min(1, "Debes registrar al menos un asistente")
            .max(100, "No se permiten más de 100 asistentes"),

        message: messageSchema
    }).strict(),

    z.object({
        status: z.literal("DECLINED"),

        attendees: z.array(z.never()).max(0).optional(),

        message: messageSchema
    }).strict()

]);

export type SubmitRsvpInput = z.infer<
    typeof submitRsvpSchema
>;

export type AttendeeInput = z.infer<
    typeof attendeeSchema
>;