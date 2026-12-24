import type { Request } from "express";

export interface AuthPayload {
    adminId: string;
    weddingId: string;
}

export function setAuth(req: Request, auth: AuthPayload): void {
    (req as Request & { auth?: AuthPayload }).auth = auth;
}

export function getAuth(req: Request): AuthPayload | undefined {
    return (req as Request & { auth?: AuthPayload }).auth;
}