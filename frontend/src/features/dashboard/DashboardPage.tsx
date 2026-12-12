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
                    if (
                        axios.isAxiosError(error) &&
                        !error.response
                    ) {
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

    // Cargando.
    if (loading) {
        return (
            <div className="py-20 text-center text-stone-500">
                {tc("loading")}
            </div>
        );
    }

    // Errores.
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
                className="rounded-xl border border-red-100 bg-red-50 p-5 text-red-700"
            >
                {errorMessage}
            </div>
        );
    }

    // Tarjetas de estadísticas.
    const cards = [
        {
            title: t("totalInvitations"),
            value: stats.invitations.total,
            subtitle: `${stats.invitations.active} ${t("activeInvitations")}`,
            badge: t("dataLabel"),
            color: "bg-[#eaf0e9] text-[#526c57]"
        },
        {
            title: t("pending"),
            value: stats.rsvp.pending,
            subtitle: t("waitingResponse"),
            badge: t("rsvpLabel"),
            color: "bg-amber-50 text-amber-700"
        },
        {
            title: t("accepted"),
            value: stats.rsvp.accepted,
            subtitle: t("acceptedDescription"),
            badge: t("rsvpLabel"),
            color: "bg-emerald-50 text-emerald-700"
        },
        {
            title: t("declined"),
            value: stats.rsvp.declined,
            subtitle: t("declinedDescription"),
            badge: t("rsvpLabel"),
            color: "bg-rose-50 text-rose-700"
        },
        {
            title: t("attendees"),
            value: stats.attendees.confirmed,
            subtitle: t("confirmedPeople"),
            badge: t("rsvpLabel"),
            color: "bg-sky-50 text-sky-700"
        },
        {
            title: t("responses"),
            value: `${stats.rsvp.responseRatePercentage}%`,
            subtitle: `${stats.rsvp.responded} ${t("responsesReceived")}`,
            badge: t("dataLabel"),
            color: "bg-violet-50 text-violet-700"
        }
    ];

    return (
        <div className="space-y-8">

            {/* Cabecera */}
            <div>
                <p className="text-sm font-medium text-[#718675] uppercase tracking-wider">
                    {t("summary")}
                </p>

                <h1 className="mt-2 text-3xl font-serif text-stone-800">
                    {t("dashboardTitle")}
                </h1>

                <p className="mt-2 text-stone-500">
                    {t("dashboardDescription")}
                </p>
            </div>

            {/* Tarjetas */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                {cards.map((card) => (
                    <article
                        key={card.title}
                        className="rounded-2xl border border-stone-100 bg-white p-6 shadow-sm"
                    >
                        <div className="flex items-center justify-between">

                            <p className="text-sm font-medium text-stone-500">
                                {card.title}
                            </p>

                            <div
                                className={`rounded-lg px-3 py-2 text-xs font-medium ${card.color}`}
                            >
                                {card.badge}
                            </div>

                        </div>

                        <p className="mt-5 text-4xl font-semibold tracking-tight text-stone-800">
                            {card.value}
                        </p>

                        <p className="mt-2 text-sm text-stone-400">
                            {card.subtitle}
                        </p>

                    </article>
                ))}

            </div>

            {/* Estado de las invitaciones */}
            <section className="rounded-2xl border border-stone-100 bg-white p-6 shadow-sm">

                <h2 className="text-xl font-serif text-stone-800">
                    {t("invitationStatus")}
                </h2>

                <p className="mt-2 text-sm text-stone-500">
                    {t("invitationStatusDescription")}
                </p>

                <div className="mt-6 flex h-4 overflow-hidden rounded-full bg-stone-100">

                    {stats.invitations.active > 0 && (
                        <>
                            <div
                                className="bg-[#718675]"
                                style={{
                                    width: `${(stats.rsvp.accepted / stats.invitations.active) * 100}%`
                                }}
                            />

                            <div
                                className="bg-rose-300"
                                style={{
                                    width: `${(stats.rsvp.declined / stats.invitations.active) * 100}%`
                                }}
                            />

                            <div
                                className="bg-amber-200"
                                style={{
                                    width: `${(stats.rsvp.pending / stats.invitations.active) * 100}%`
                                }}
                            />
                        </>
                    )}

                </div>

                {/* Leyenda */}
                <div className="mt-5 flex flex-wrap gap-6 text-sm">

                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[#718675]" />
                        <span className="text-stone-600">
                            {t("acceptedLegend")}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-rose-300" />
                        <span className="text-stone-600">
                            {t("declinedLegend")}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-amber-200" />
                        <span className="text-stone-600">
                            {t("pendingLegend")}
                        </span>
                    </div>

                </div>

            </section>

        </div>
    );
}