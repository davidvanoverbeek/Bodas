declare global {
    namespace Express {
        interface Request {
            auth?: {
                adminId: string;
                weddinId: string;
            };
        }
    }
}

export {}