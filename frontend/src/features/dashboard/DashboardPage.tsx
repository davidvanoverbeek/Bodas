import { useEffect, useState } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { api } from "../../services/api";

interface DashboardStats {
    invitations: {
        total: number;
        active: number;
        inactive: number;
    };
    rsvp: {
        pending: number;
        accepted: number;
        declined: number;
        responded: number;
        responseRatePercentage: number;
    };
    attendees: {
        confirmed: number;
    };
}

interface DashboardApiResponse {
    success: boolean;
    data: DashboardStats;
}

type DashboardError =
    | "connection"
    | "load"
    | "unexpected"
    | null;

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<DashboardError>(null);

    const { t } = useTranslation("admin");
    const { t: tc } = useTranslation("common");

    useEffect(() => {
        let cancelled = false;

        async function loadDashboard() {
            setLoading(true);
            setError(null);

            try {
                const response = await api.get<DashboardApiResponse>(
                    "/dashboard/stats"
                );

                if (!cancelled) {
                    setStats(response.data.data);
                }
            } catch (error) {
                if (!cancelled) {
                    if (axios.isAxiosError(error) && !error.response) {
                        setError("connection");
                    } else if (axios.isAxiosError(error)) {
                        setError("load");
                    } else {
                        setError("unexpected");
                    }
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadDashboard();

        return () => {
            cancelled = true;
        };
    }, []);

    if (loading) {
        return (
            <div className="py-20 text-center text-[var(--color-text-muted)]">
                {tc("loading")}
            </div>
        );
    }

    if (error || !stats) {
        let errorMessage = t("noDashboardData");

        if (error === "connection") {
            errorMessage = tc("connectionError");
        } else if (error === "load") {
            errorMessage = t("dashboardLoadError");
        } else if (error === "unexpected") {
            errorMessage = tc("unexpectedError");
        }

        return (
            <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
            >
                {errorMessage}
            </div>
        );
    }

    const cards = [
        {
            title: t("totalInvitations"),
            value: stats.invitations.total,
            subtitle: `${stats.invitations.active} ${t("activeInvitations")}`,
            badge: t("dataLabel"),
            color: "bg-[var(--color-surface-secondary)] text-[var(--color-primary)]"
        },
        {
            title: t("pending"),
            value: stats.rsvp.pending,
            subtitle: t("waitingResponse"),
            badge: t("rsvpLabel"),
            color: "bg-amber-50 text-amber-800"
        },
        {
            title: t("accepted"),
            value: stats.rsvp.accepted,
            subtitle: t("acceptedDescription"),
            badge: t("rsvpLabel"),
            color: "bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
        },
        {
            title: t("declined"),
            value: stats.rsvp.declined,
            subtitle: t("declinedDescription"),
            badge: t("rsvpLabel"),
            color: "bg-rose-50 text-rose-800"
        },
        {
            title: t("attendees"),
            value: stats.attendees.confirmed,
            subtitle: t("confirmedPeople"),
            badge: t("rsvpLabel"),
            color: "bg-[var(--color-surface-secondary)] text-[var(--color-primary-light)]"
        },
        {
            title: t("responses"),
            value: `${stats.rsvp.responseRatePercentage}%`,
            subtitle: `${stats.rsvp.responded} ${t("responsesReceived")}`,
            badge: t("dataLabel"),
            color: "bg-[var(--color-background)] text-[var(--color-primary)]"
        }
    ];

    const activeInvitations = stats.invitations.active;

    const acceptedWidth = activeInvitations > 0
        ? (stats.rsvp.accepted / activeInvitations) * 100
        : 0;

    const declinedWidth = activeInvitations > 0
        ? (stats.rsvp.declined / activeInvitations) * 100
        : 0;

    const pendingWidth = activeInvitations > 0
        ? (stats.rsvp.pending / activeInvitations) * 100
        : 0;

    return (
        <div className="space-y-8">

            <div>
                <p className="text-sm font-medium uppercase tracking-wider text-[var(--color-primary-light)]">
                    {t("summary")}
                </p>

                <h1 className="mt-2 font-serif text-3xl text-[var(--color-primary)]">
                    {t("dashboardTitle")}
                </h1>

                <p className="mt-2 text-[var(--color-text-muted)]">
                    {t("dashboardDescription")}
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                {cards.map((card) => (
                    <article
                        key={card.title}
                        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]"
                    >
                        <div className="flex items-center justify-between gap-3">

                            <p className="text-sm font-medium text-[var(--color-text-muted)]">
                                {card.title}
                            </p>

                            <div className={`rounded-lg px-3 py-2 text-xs font-medium ${card.color}`}>
                                {card.badge}
                            </div>

                        </div>

                        <p className="mt-5 text-4xl font-semibold tracking-tight text-[var(--color-text)]">
                            {card.value}
                        </p>

                        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                            {card.subtitle}
                        </p>

                    </article>
                ))}

            </div>

            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">

                <h2 className="font-serif text-xl text-[var(--color-primary)]">
                    {t("invitationStatus")}
                </h2>

                <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                    {t("invitationStatusDescription")}
                </p>

                <div className="mt-6 flex h-4 overflow-hidden rounded-full bg-[var(--color-surface-secondary)]">

                    {activeInvitations > 0 && (
                        <>
                            <div
                                className="bg-[var(--color-primary)] transition-all"
                                style={{ width: `${acceptedWidth}%` }}
                            />

                            <div
                                className="bg-[var(--color-accent)] transition-all"
                                style={{ width: `${declinedWidth}%` }}
                            />

                            <div
                                className="bg-[var(--color-gold)] transition-all"
                                style={{ width: `${pendingWidth}%` }}
                            />
                        </>
                    )}

                </div>

                <div className="mt-5 flex flex-wrap gap-6 text-sm">

                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[var(--color-primary)]" />
                        <span className="text-[var(--color-text)]">
                            {t("acceptedLegend")}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[var(--color-accent)]" />
                        <span className="text-[var(--color-text)]">
                            {t("declinedLegend")}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[var(--color-gold)]" />
                        <span className="text-[var(--color-text)]">
                            {t("pendingLegend")}
                        </span>
                    </div>

                </div>

            </section>

        </div>
    );
}