import {
    useState,
    type FormEvent
} from "react";
import { useNavigate, Navigate } from "react-router";
import axios from "axios";
import { useAuth } from "./AuthContext";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../../components/common/LanguageSwitcher";

export default function LoginPage() {
    const navigate = useNavigate();
    const { t } = useTranslation("auth");
    const { t: tc } = useTranslation("common");
    const { login, isAuthenticated } = useAuth();

    const [weddingSlug, setWeddingSlug] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (isAuthenticated) {
        return <Navigate to="/admin/dashboard" replace />;
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            await login({
                weddingSlug: weddingSlug.trim(),
                email: email.trim(),
                password
            });

            navigate("/admin/dashboard", { replace: true });
        } catch (error) {
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 401) {
                    setError(t("invalidCredentials"));
                } else if (!error.response) {
                    setError(tc("connectionError"));
                } else {
                    setError(t("loginError"));
                }
            } else {
                setError(tc("unexpectedError"));
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-5 py-10">
            <div className="w-full max-w-md">

                <div className="mb-6 flex justify-end">
                    <LanguageSwitcher />
                </div>

                <div className="mb-9 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-primary)] font-serif text-2xl text-[var(--color-surface)] shadow-[var(--shadow-soft)]">
                        B
                    </div>

                    <h1 className="font-serif text-3xl text-[var(--color-primary)]">
                        {tc("appName")}
                    </h1>

                    <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                        {t("eyebrow")}
                    </p>
                </div>

                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 shadow-[var(--shadow-soft)]">

                    <div className="mb-7">
                        <h2 className="text-2xl font-semibold text-[var(--color-text)]">
                            {t("title")}
                        </h2>

                        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                            {t("description")}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label
                                htmlFor="weddingSlug"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                            >
                                {t("weddingSlug")}
                            </label>

                            <input
                                id="weddingSlug"
                                type="text"
                                value={weddingSlug}
                                onChange={(event) => setWeddingSlug(event.target.value)}
                                placeholder="boda-david-carmen"
                                required
                                autoComplete="off"
                                className="form-input"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                            >
                                {t("email")}
                            </label>

                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="correo@ejemplo.com"
                                required
                                autoComplete="username"
                                className="form-input"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                            >
                                {t("password")}
                            </label>

                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Introduce tu contraseña"
                                required
                                autoComplete="current-password"
                                className="form-input"
                            />
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="primary-button w-full disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? t("signingIn") : t("signIn")}
                        </button>

                    </form>
                </div>

                <p className="mt-7 text-center text-xs text-[var(--color-text-muted)]">
                    Boda Online • Panel privado
                </p>

            </div>
        </main>
    );
}