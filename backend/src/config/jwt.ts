import "dotenv/config";

export const JWT_ISSUER = "boda-online-api";
export const JWT_AUDIENCE = "boda-online-admin";
export const JWT_EXPIRES_IN_SECONDS = 15 * 60;

export function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;

    if (!secret || Buffer.byteLength(secret, "utf-8") < 32) {
        throw new Error(
            "JWT_SECRET no está configurado correctamente. Debe tener al menos 32 bytes."
        );
    }

    return secret;
}