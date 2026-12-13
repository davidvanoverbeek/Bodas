import { useEffect, useMemo, useState } from "react";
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
        adults: number;
        children: number;
    };
    capacity: {
        total: number;
        occupied: number;
        remaining: number;
    };
    dietary: {
        totalWithRequirements: number;
        summary: {
            label: string;
            count: number;
        }[];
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

    const cards = useMemo(() => {
        if (!stats) return [];

        return [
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
    }, [stats, t]);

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

    const capacityPercentage = stats.capacity.total > 0
        ? Math.min(
            (stats.capacity.occupied / stats.capacity.total) * 100,
            100
        )
        : 0;

    return (
        <div className="space-y-8">

            {/* Cabecera */}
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

            {/* Tarjetas principales */}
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

            {/* Estado de las invitaciones */}
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">

                <h2 className="font-serif text-xl text-[var(--color-primary)]">
                    {t("invitationStatus")}
                </h2>

                <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                    {t("invitationStatusDescription")}
                </p>

                <div
                    className="mt-6 flex h-4 overflow-hidden rounded-full bg-[var(--color-surface-secondary)]"
                    role="img"
                    aria-label={`${stats.rsvp.accepted} ${t("acceptedLegend")}, ${stats.rsvp.declined} ${t("declinedLegend")}, ${stats.rsvp.pending} ${t("pendingLegend")}`}
                >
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

            {/* Capacidad y asistentes */}
            <div className="grid gap-5 xl:grid-cols-2">

                <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">

                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                {t("capacityTitle")}
                            </p>

                            <h2 className="mt-2 font-serif text-2xl text-[var(--color-primary)]">
                                {stats.capacity.occupied} / {stats.capacity.total}
                            </h2>
                        </div>

                        <div className="text-right">
                            <p className="text-2xl font-semibold text-[var(--color-primary)]">
                                {capacityPercentage.toFixed(1)}%
                            </p>

                            <p className="text-xs text-[var(--color-text-muted)]">
                                {t("capacityOccupied")}
                            </p>
                        </div>
                    </div>

                    <div
                        className="mt-6 h-4 overflow-hidden rounded-full bg-[var(--color-surface-secondary)]"
                        role="progressbar"
                        aria-valuenow={Math.round(capacityPercentage)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div
                            className="h-full rounded-full bg-[var(--color-primary)] transition-all"
                            style={{ width: `${capacityPercentage}%` }}
                        />
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                        <div>
                            <p className="text-2xl font-semibold text-[var(--color-text)]">
                                {stats.capacity.total}
                            </p>
                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                {t("totalPlaces")}
                            </p>
                        </div>

                        <div>
                            <p className="text-2xl font-semibold text-[var(--color-primary)]">
                                {stats.capacity.occupied}
                            </p>
                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                {t("occupiedPlaces")}
                            </p>
                        </div>

                        <div>
                            <p className="text-2xl font-semibold text-[var(--color-success)]">
                                {stats.capacity.remaining}
                            </p>
                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                {t("remainingPlaces")}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Adultos y niños */}
                <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">

                    <p className="text-sm text-[var(--color-text-muted)]">
                        {t("attendeeBreakdown")}
                    </p>

                    <h2 className="mt-2 font-serif text-2xl text-[var(--color-primary)]">
                        {stats.attendees.confirmed} {t("attendees")}
                    </h2>

                    <div className="mt-6 grid grid-cols-2 gap-4">

                        <div className="rounded-xl bg-[var(--color-surface-secondary)] p-5">
                            <p className="text-3xl font-semibold text-[var(--color-primary)]">
                                {stats.attendees.adults}
                            </p>

                            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                                {t("adults")}
                            </p>
                        </div>

                        <div className="rounded-xl bg-[var(--color-background)] p-5">
                            <p className="text-3xl font-semibold text-[var(--color-primary)]">
                                {stats.attendees.children}
                            </p>

                            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                                {t("children")}
                            </p>
                        </div>

                    </div>
                </section>

            </div>

            {/* Alergias e intolerancias */}
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="font-serif text-xl text-[var(--color-primary)]">
                            {t("dietaryTitle")}
                        </h2>

                        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                            {t("dietaryDescription")}
                        </p>
                    </div>

                    <span className="rounded-full bg-[var(--color-surface-secondary)] px-4 py-2 text-sm font-medium text-[var(--color-primary)]">
                        {stats.dietary.totalWithRequirements}
                    </span>
                </div>

                {stats.dietary.summary.length > 0 ? (
                    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {stats.dietary.summary.map((item, index) => (
                            <div
                                key={`${item.label}-${index}`}
                                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] p-4"
                            >
                                <span className="text-sm text-[var(--color-text)]">
                                    {item.label}
                                </span>

                                <span className="shrink-0 rounded-full bg-[var(--color-surface-secondary)] px-3 py-1 text-sm font-semibold text-[var(--color-primary)]">
                                    {item.count}
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="mt-6 rounded-xl bg-[var(--color-background)] p-5 text-sm text-[var(--color-text-muted)]">
                        {t("noDietaryRequirements")}
                    </p>
                )}

            </section>

        </div>
    );
}