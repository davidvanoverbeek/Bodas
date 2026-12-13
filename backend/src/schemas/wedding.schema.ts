import { z } from "zod";

const dateSchema = z
    .string()
    .nullable()
    .refine(
        (value) =>
            value === null ||
            (
                value.length <= 40 &&
                !Number.isNaN(Date.parse(value))
            ),
        "La fecha no es válida."
    );

const textSchema = (maxLength: number) =>
    z.string()
        .trim()
        .max(maxLength)
        .nullable();

const timeSchema = z
    .string()
    .regex(
        /^([01]\d|2[0-3]):[0-5]\d$/,
        "La hora debe tener el formato HH:mm."
    )
    .nullable();

export const updateWeddingSchema = z.object({

    // Datos generales
    coupleNames: z
        .string()
        .trim()
        .min(2, "Los nombres deben tener al menos 2 caracteres.")
        .max(120)
        .optional(),

    // Campos antiguos (se mantienen por compatibilidad)
    weddingDate: dateSchema.optional(),
    venueName: textSchema(160).optional(),
    venueAddress: textSchema(300).optional(),

    // Ceremonia
    ceremonyDate: dateSchema.optional(),
    ceremonyTime: timeSchema.optional(),
    ceremonyVenueName: textSchema(160).optional(),
    ceremonyVenueAddress: textSchema(300).optional(),

    // Celebración
    receptionDate: dateSchema.optional(),
    receptionTime: timeSchema.optional(),
    receptionVenueName: textSchema(160).optional(),
    receptionVenueAddress: textSchema(300).optional(),

    // Configuración de la invitación
    rsvpDeadline: dateSchema.optional(),
    invitationMessage: textSchema(1200).optional()

})
.strict()
.refine(
    (data) => Object.keys(data).length > 0,
    "Debes proporcionar al menos un campo."
);

export type UpdateWeddingInput = z.infer<
    typeof updateWeddingSchema
>;