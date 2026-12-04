import { z } from "zod";

export const loginSchema = z.object({
    weddingSlug: z
        .string()
        .trim()
        .min(1, "El identificador de la boda es obligatorio")
        .max(80),

    email: z
        .string()
        .trim()
        .email("Introduce un correo electrónico válido")
        .max(254)
        .transform((email) => email.toLowerCase()),
    
    password: z
        .string()
        .min(1, "La contraseña es obligatoria")
        .max(128, "La contraseña es demasiado larga")
}).strict();

export type LoginInput = z.infer<typeof loginSchema>;