import { z } from "zod";

export const updateWeddingSchema = z.object({
    coupleNames: z
        .string()
        .trim()
        .min(2, "Los nombres deben tener al menos 2 caracteres.")
        .max(120),

    weddingDate: z
        .string()
        .nullable()
        .refine(
            (value) =>
                value === null ||
                (
                    !Number.isNaN(Date.parse(value)) &&
                    value.length <= 40
                ),
            "La fecha no es válida."
        )
        .optional(),

    venueName: z
        .string()
        .trim()
        .max(160)
        .nullable()
        .optional(),

    venueAddress: z
        .string()
        .trim()
        .max(300)
        .nullable()
        .optional()
})
.strict()
.refine(
    (data) => Object.keys(data).length > 0,
    "Debes proporcionar al menos un campo."
);

export type UpdateWeddingInput = z.infer<
    typeof updateWeddingSchema
>;