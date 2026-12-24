import "express";

declare global {
    namespace Express {
        interface Request {
            auth?: {
                adminId: string;
                weddingId: string;
            };
        }
    }
}