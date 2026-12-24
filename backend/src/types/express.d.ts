import "express";

declare module "express" {
    interface Request {
        auth?: {
            adminId: string;
            weddingId: string;
        };
    }
}