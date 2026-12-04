import { createHash, randomBytes } from "node:crypto";

export function createInvitationToken() {
    const token = randomBytes(32).toString("base64url");

    const tokenHash = hashInvitationToken(token);

    return {
        token,
        tokenHash
    };
}

export function hashInvitationToken(token: string): string {
    return createHash("sha256")
        .update(token, "utf-8")
        .digest("hex");
}