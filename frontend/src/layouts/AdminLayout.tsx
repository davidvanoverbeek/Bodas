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

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
            isActive
                ? "bg-[var(--color-surface-secondary)] text-[var(--color-primary)]"
                : "text-[var(--color-text)] hover:bg-[var(--color-background)]"
        }`;

    return (
        <div className="min-h-screen bg-[var(--color-background)] lg:grid lg:grid-cols-[250px_1fr]">

            <aside className="border-r border-[var(--color-border)] bg-[var(--color-surface)]">

                <div className="border-b border-[var(--color-border)] p-6">

                    <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-primary)] font-serif text-xl text-[var(--color-surface)]">
                            B
                        </div>

                        <div>
                            <h1 className="font-serif text-xl text-[var(--color-primary)]">
                                Boda Online
                            </h1>

                            <p className="text-xs text-[var(--color-text-muted)]">
                                {t("administration")}
                            </p>
                        </div>

                    </div>

                </div>

                <nav className="space-y-2 p-4">

                    <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                        {t("general")}
                    </p>

                    <NavLink
                        to="/admin/dashboard"
                        className={navLinkClass}
                    >
                        <span>▦</span>
                        {t("dashboard")}
                    </NavLink>

                    <NavLink
                        to="/admin/invitations"
                        className={navLinkClass}
                    >
                        <span>♧</span>
                        {t("invitations")}
                    </NavLink>

                    <NavLink
                        to="/admin/confirmations"
                        className={navLinkClass}
                    >
                        <span>♡</span>
                        {t("confirmations.nav", { ns: "invitations" })}
                    </NavLink>

                    <div className="my-4 border-t border-[var(--color-border)]" />

                    <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                        {t("settingsSection")}
                    </p>

                    <NavLink
                        to="/admin/wedding-settings"
                        className={navLinkClass}
                    >
                        <span>⚙</span>
                        {t("weddingSettings")}
                    </NavLink>

                </nav>

                <div className="mx-4 mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">

                    <p className="mb-1 text-xs text-[var(--color-text-muted)]">
                        {t("event")}
                    </p>

                    <p className="text-sm font-medium text-[var(--color-text)]">
                        {wedding?.coupleNames}
                    </p>

                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        {wedding?.slug}
                    </p>

                </div>

            </aside>

            <div className="min-w-0">

                <header className="flex flex-col gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-10">

                    <div>
                        <p className="text-sm text-[var(--color-text-muted)]">
                            {t("panelControl")}
                        </p>

                        <p className="font-medium text-[var(--color-text)]">
                            {wedding?.coupleNames}
                        </p>
                    </div>

                    <div className="flex items-center gap-4">

                        <div className="text-right">
                            <p className="text-sm font-medium text-[var(--color-text)]">
                                {admin?.email}
                            </p>

                            <p className="text-xs text-[var(--color-text-muted)]">
                                {t("administrator")}
                            </p>
                        </div>

                        <LanguageSwitcher />

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm text-[var(--color-primary)] transition hover:bg-[var(--color-surface-secondary)]"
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