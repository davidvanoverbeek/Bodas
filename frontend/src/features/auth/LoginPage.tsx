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
        return (
            <Navigate
                to = "/admin/dashboard"
                replace
            />
        );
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

            navigate("/admin/dashboard", {
                replace: true
            });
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
        <main className="min-h-screen flex items-center justify-center bg-[#f4f2ec] px-5 pt-10">
            <div className="w-full max-w-md">
                <div className="mb-6 flex justify-end">
                    <LanguageSwitcher />
                </div>
                
                <div className="text-center mb-9">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#718675] text-white text-2xl font-serif">
                        B
                    </div>
                    
                    <h1 className="text-3xl font-serif text-[#35463a]">
                        {tc("appName")}
                    </h1>
                    
                    <p className="mt-2 text-sm text-stone-500">
                        {t("eyebrow")}
                    </p>
                </div>

                <div className="rounded-2xl bg-white p-8 shadow-xl shadow-stone-200/50 border border-stone-100">
                    <div className="mb-7">
                        <h2 className="text-2xl font-semibold text-stone-800">
                            {t("title")}
                        </h2>

                        <p className="mt-2 text-sm text-stone-500">
                            {t("description")}
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >
                        <div>
                            <label
                                htmlFor="weddingSlug"
                                className="block text-sm font-medium text-stone-700 mb-2"
                            >
                                {t("weddingSlug")}
                            </label>

                            <input
                                id="weddingSlug" 
                                type="text"
                                value={weddingSlug} 
                                onChange={(event) =>
                                    setWeddingSlug(event.target.value)
                                }
                                placeholder="boda-david-carmen"
                                required
                                autoComplete="off"
                                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-[#718675] focus:ring-2 focus:ring-[#718675]/20"
                            />
                        </div>

                        <div></div><div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-stone-700 mb-2"
                            >
                                {t("email")}
                            </label>

                            <input
                                id="email" 
                                type="email"
                                value={email} 
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                placeholder="correo@ejemplo.com"
                                required
                                autoComplete="username"
                                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-[#718675] focus:ring-2 focus:ring-[#718675]/20"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-stone-700 mb-2"
                            >
                                {t("password")}
                            </label>

                            <input
                                id="password" 
                                type="password"
                                value={password} 
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                placeholder="Introduce tu contraseña"
                                required
                                autoComplete="current-password"
                                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-[#718675] focus:ring-2 focus:ring-[#718675]/20"
                            />
                        </div>

                        {error && (
                                <div
                                    role="alert"
                                    className="rounded-lg bg-red-50 border border-red-100 p-3 text-sm text-red-700"
                                >
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className=" hover:bg-[#596f5e] disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {loading
                                    ? t("signingIn")
                                    : t("signIn")}
                            </button>
                    </form>
                </div>

                <p className="mt-7 text-center text-xs text-stone-400">
                    Boda Online • Panel privado
                </p>
            </div>
        </main>
    );
}