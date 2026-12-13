import {
    createHash,
    createCipheriv,
    createDecipheriv,
    randomBytes
} from "node:crypto";

const ALGORITHM = "aes-256-gcm";

function getEncryptionKey(): Buffer {
    const key = process.env.INVITATION_TOKEN_ENCRYPTION_KEY;

    if (!key) {
        throw new Error(
            "INVITATION_TOKEN_ENCRYPTION_KEY no está configurada."
        );
    }

    const buffer = Buffer.from(key, "base64");

    if (buffer.length !== 32) {
        throw new Error(
            "INVITATION_TOKEN_ENCRYPTION_KEY debe contener exactamente 32 bytes en base64."
        );
    }

    return buffer;
}

export function createInvitationToken() {
    const token = randomBytes(32).toString("base64url");

    return {
        token,
        tokenHash: hashInvitationToken(token),
        tokenEncrypted: encryptInvitationToken(token)
    };
}

export function hashInvitationToken(token: string): string {
    return createHash("sha256")
        .update(token, "utf-8")
        .digest("hex");
}

export function encryptInvitationToken(token: string): string {
    const key = getEncryptionKey();
    const iv = randomBytes(12);

    const cipher = createCipheriv(ALGORITHM, key, iv);

    const encrypted = Buffer.concat([
        cipher.update(token, "utf-8"),
        cipher.final()
    ]);

    const authTag = cipher.getAuthTag();

    return [
        "v1",
        iv.toString("base64url"),
        authTag.toString("base64url"),
        encrypted.toString("base64url")
    ].join(".");
}

export function decryptInvitationToken(
    encryptedToken: string
): string {
    const [version, ivEncoded, authTagEncoded, encrypted] =
        encryptedToken.split(".");

    if (
        version !== "v1" ||
        !ivEncoded ||
        !authTagEncoded ||
        !encrypted
    ) {
        throw new Error("Formato de token cifrado no válido.");
    }

    const key = getEncryptionKey();

    const iv = Buffer.from(ivEncoded, "base64url");
    const authTag = Buffer.from(authTagEncoded, "base64url");
    const encryptedData = Buffer.from(encrypted, "base64url");

    const decipher = createDecipheriv(ALGORITHM, key, iv);

    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
        decipher.update(encryptedData),
        decipher.final()
    ]);

    return decrypted.toString("utf-8");
}