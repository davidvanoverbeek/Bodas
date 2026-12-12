import {
    NavLink,
    Outlet,
    useNavigate
} from "react-router";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/common/LanguageSwitcher";
import { useAuth } from "../features/auth/AuthContext";

export default function AdminLayout() {
    const { admin, wedding, logout } = useAuth();
    const { t } = useTranslation("admin");
    const { t: tc } = useTranslation("common");
    
    const navigate = useNavigate();

    function handleLogout() {
        logout();

        navigate("/admin/login", {
            replace: true
        });
    }

    return (
        <div className="min-h-screen bg-[#f6f7f3] lg:grid lg:grid-cols-[250px_1fr]">

            <aside className="bg-white border-r border-stone-200">

                <div className="border-b border-stone-100 p-6">

                    <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#718675] text-white font-serif text-xl">
                            B
                        </div>

                        <div>
                            <h1 className="font-serif text-xl text-[#35463a]">
                                Boda Online
                            </h1>

                            <p className="text-xs text-stone-400">
                                {t("administration")}
                            </p>
                        </div>

                    </div>

                </div>

                <nav className="p-4 space-y-2">

                    <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-stone-400">
                        {t("general")}
                    </p>

                    <NavLink
                        to="/admin/dashboard"
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                isActive
                                    ? "bg-[#eaf0e9] text-[#526c57]"
                                    : "text-stone-600 hover:bg-stone-50"
                            }`
                        }
                    >
                        <span>▦</span>
                        {t("dashboard")}
                    </NavLink>

                    <NavLink
                        to="/admin/invitations"
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                isActive
                                    ? "bg-[#eaf0e9] text-[#526c57]"
                                    : "text-stone-600 hover:bg-stone-50"
                            }`
                        }
                    >
                        <span>♧</span>
                        {t("invitations")}
                    </NavLink>

                    <div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-stone-400">
                        <span>♡ {t("guests")}</span>
                        <span className="text-xs">{t("commingSoon")}</span>
                    </div>

                </nav>

                <div className="mx-4 mt-6 rounded-xl bg-[#f6f7f3] p-4">

                    <p className="text-xs text-stone-400 mb-1">
                        {t("event")}
                    </p>

                    <p className="font-medium text-sm text-stone-700">
                        {wedding?.coupleNames}
                    </p>

                    <p className="text-xs text-stone-400 mt-1">
                        {wedding?.slug}
                    </p>

                </div>

            </aside>

            <div className="min-w-0">

                <header className="flex flex-col gap-3 border-b border-stone-200 bg-white px-6 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-10">

                    <div>
                        <p className="text-sm text-stone-400">
                            {t("panelControl")}
                        </p>

                        <p className="font-medium text-stone-700">
                            {wedding?.coupleNames}
                        </p>
                    </div>

                    <div className="flex items-center gap-4">

                        <div className="text-right">
                            <p className="text-sm font-medium text-stone-700">
                                {admin?.email}
                            </p>

                            <p className="text-xs text-stone-400">
                                {t("administrator")}
                            </p>
                        </div>

                        <LanguageSwitcher />

                        <button
                            onClick={handleLogout}
                            className="rounded-lg border border-stone-200 px-4 py-2 text-sm text-stone-600 transition hover:bg-stone-50"
                        >
                            {tc("logout")}
                        </button>

                    </div>

                </header>

                <main className="p-6 lg:p-10">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}