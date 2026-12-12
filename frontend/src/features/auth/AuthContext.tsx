import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode
} from "react";

import { api, setAccessToken } from "../../services/api";

import type {
    AdminIdentity,
    WeddingIdentity,
    LoginCredentials,
    LoginApiResponse,
    MeApiResponse,
    AuthContextValue
} from "./auth.types";

interface AuthProviderProps {
    children: ReactNode;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
    const [admin, setAdmin] = useState<AdminIdentity | null>(null);
    const [wedding, setWedding] = useState<WeddingIdentity | null>(null);
    const [token, setToken] = useState<string | null>(null);

    async function login(credentials: LoginCredentials) {
        const response = await api.post<LoginApiResponse>(
            "/auth/login",
            credentials
        );

        const accessToken = response.data.data.accessToken;

        setAccessToken(accessToken);

        try {
            const session = await api.get<MeApiResponse>("/auth/me");

            setToken(accessToken);
            setAdmin(session.data.data.admin);
            setWedding(session.data.data.wedding);
        } catch (error) {
            setAccessToken(null);
            setToken(null);
            setAdmin(null);
            setWedding(null);

            throw error;
        }
    }

    function logout() {
        setAccessToken(null);
        setToken(null);
        setAdmin(null);
        setWedding(null);
    }

    function updateWeddingData(updatedWedding: WeddingIdentity) {
        setWedding(updatedWedding);
    }

    useEffect(() => {
        function handleSessionExpired() {
            setAccessToken(null);
            setToken(null);
            setAdmin(null);
            setWedding(null);
        }

        window.addEventListener(
            "auth:expired",
            handleSessionExpired
        );

        return () => {
            window.removeEventListener(
                "auth:expired",
                handleSessionExpired
            );
        };
    }, []);

    const value = useMemo<AuthContextValue>(() => ({
        admin,
        wedding,
        isAuthenticated: Boolean(token && admin && wedding),
        login,
        logout,
        updateWeddingData
    }), [admin, wedding, token]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth debe utilizarse dentro de AuthProvider"
        );
    }

    return context;
}