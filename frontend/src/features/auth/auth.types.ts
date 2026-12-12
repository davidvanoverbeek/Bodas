export interface LoginCredentials {
    weddingSlug: string;
    email: string;
    password: string;
}

export interface AdminIdentity {
    id: string;
    email: string;
}

export interface WeddingIdentity {
    id: string;
    slug: string;
    coupleNames: string;
}

export interface LoginApiResponse {
    success: boolean;
    data: {
        accessToken: string;
        tokenType: string;
        expiresIn: number;
        admin: AdminIdentity & {
            weddingId: string;
        };
    };
}

export interface MeApiResponse {
    success: boolean;
    data: {
        admin: AdminIdentity;
        wedding: WeddingIdentity;
    };
}

export interface AuthContextValue {
    admin: AdminIdentity | null;
    wedding: WeddingIdentity | null;
    isAuthenticated: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => void;
    updateWeddingData: (wedding: WeddingIdentity) => void;
}