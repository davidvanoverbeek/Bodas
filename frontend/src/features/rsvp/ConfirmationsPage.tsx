import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
    getConfirmations,
    exportConfirmations
} from "./services/confirmations.service";

import type {
    Confirmation,
    ConfirmationStatus
} from "./confirmations.types";

type StatusFilter = "ALL" | ConfirmationStatus;

export default function ConfirmationsPage() {
    const { t, i18n } = useTranslation("invitations");

    const [confirmations, setConfirmations] = useState<Confirmation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<StatusFilter>("ALL");
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        void loadConfirmations();
    }, []);

    async function loadConfirmations() {
        try {
            setLoading(true);
            setError("");

            const data = await getConfirmations();

            setConfirmations(data);
        } catch {
            setError(t("confirmations.loadError"));
        } finally {
            setLoading(false);
        }
    }

    const stats = useMemo(() => {
        const accepted = confirmations.filter(
            item => item.rsvp?.status === "ACCEPTED"
        );

        const declined = confirmations.filter(
            item => item.rsvp?.status === "DECLINED"
        );

        const pending = confirmations.filter(
            item => !item.rsvp || item.rsvp.status === "PENDING"
        );

        const attendees = accepted.reduce(
            (total, item) => total + (item.rsvp?.attendees.length ?? 0),
            0
        );

        return {
            total: confirmations.length,
            accepted: accepted.length,
            declined: declined.length,
            pending: pending.length,
            attendees
        };
    }, [confirmations]);

    const filteredConfirmations = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return confirmations.filter(item => {
            const status = item.rsvp?.status ?? "PENDING";

            const matchesFilter =
                filter === "ALL" || status === filter;

            const attendeeNames = item.rsvp?.attendees
                .map(attendee =>
                    `${attendee.firstName} ${attendee.lastName}`
                )
                .join(" ") ?? "";

            const searchableText = [
                item.displayName,
                attendeeNames,
                item.rsvp?.message ?? ""
            ].join(" ").toLowerCase();

            const matchesSearch =
                !normalizedSearch ||
                searchableText.includes(normalizedSearch);

            return matchesFilter && matchesSearch;
        });
    }, [confirmations, filter, search]);

    function getStatusLabel(status: ConfirmationStatus | undefined) {
        switch (status) {
            case "ACCEPTED":
                return t("confirmations.status.accepted");

            case "DECLINED":
                return t("confirmations.status.declined");

            default:
                return t("confirmations.status.pending");
        }
    }

    function getStatusClass(status: ConfirmationStatus | undefined) {
        switch (status) {
            case "ACCEPTED":
                return "bg-green-50 text-green-700";

            case "DECLINED":
                return "bg-red-50 text-red-700";

            default:
                return "bg-amber-50 text-amber-700";
        }
    }

    function formatDate(date: string | null | undefined) {
        if (!date) {
            return "—";
        }

        return new Intl.DateTimeFormat(
            i18n.resolvedLanguage === "nl" ? "nl-NL" : "es-ES",
            {
                dateStyle: "medium",
                timeStyle: "short"
            }
        ).format(new Date(date));
    }

    async function handleExport(format: "csv" | "xlsx") {
        try {
            setExporting(true);
            await exportConfirmations(format);
        } catch {
            setError(t("confirmations.exportError"));
        } finally {
            setExporting(false);
        }
    }

    if (loading) {
        return (
            <div className="py-16 text-center text-[var(--color-text-muted)]">
                {t("confirmations.loading")}
            </div>
        );
    }

    return (
        <div className="space-y-8">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">
                        {t("confirmations.eyebrow")}
                    </p>

                    <h1 className="font-serif text-4xl text-[var(--color-primary)]">
                        {t("confirmations.title")}
                    </h1>

                    <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                        {t("confirmations.description")}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">

                    <button
                        type="button"
                        onClick={() => void handleExport("csv")}
                        disabled={exporting}
                        className="secondary-button"
                    >
                        {t("confirmations.exportCsv")}
                    </button>

                    <button
                        type="button"
                        onClick={() => void handleExport("xlsx")}
                        disabled={exporting}
                        className="primary-button"
                    >
                        {t("confirmations.exportExcel")}
                    </button>

                </div>

            </div>

            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

                <StatCard
                    label={t("confirmations.stats.total")}
                    value={stats.total}
                />

                <StatCard
                    label={t("confirmations.stats.accepted")}
                    value={stats.accepted}
                />

                <StatCard
                    label={t("confirmations.stats.pending")}
                    value={stats.pending}
                />

                <StatCard
                    label={t("confirmations.stats.declined")}
                    value={stats.declined}
                />

                <StatCard
                    label={t("confirmations.stats.attendees")}
                    value={stats.attendees}
                />

            </div>

            <section className="surface-card space-y-5 rounded-2xl p-6">

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                    <div>
                        <h2 className="font-serif text-2xl text-[var(--color-primary)]">
                            {t("confirmations.listTitle")}
                        </h2>

                        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            {t("confirmations.results", {
                                count: filteredConfirmations.length
                            })}
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">

                        <input
                            type="search"
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            placeholder={t("confirmations.search")}
                            className="form-input min-w-0 sm:w-64"
                        />

                        <select
                            value={filter}
                            onChange={event =>
                                setFilter(event.target.value as StatusFilter)
                            }
                            className="form-input sm:w-48"
                        >
                            <option value="ALL">
                                {t("confirmations.filters.all")}
                            </option>

                            <option value="ACCEPTED">
                                {t("confirmations.filters.accepted")}
                            </option>

                            <option value="PENDING">
                                {t("confirmations.filters.pending")}
                            </option>

                            <option value="DECLINED">
                                {t("confirmations.filters.declined")}
                            </option>
                        </select>

                    </div>

                </div>

                {filteredConfirmations.length === 0 ? (

                    <div className="rounded-xl bg-[var(--color-background)] px-6 py-12 text-center">
                        <p className="font-serif text-xl text-[var(--color-primary)]">
                            {t("confirmations.emptyTitle")}
                        </p>

                        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                            {t("confirmations.emptyDescription")}
                        </p>
                    </div>

                ) : (

                    <div className="space-y-3">

                        {filteredConfirmations.map(item => {
                            const status = item.rsvp?.status ?? "PENDING";
                            const attendees = item.rsvp?.attendees ?? [];

                            return (
                                <details
                                    key={item.id}
                                    className="group rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                                >

                                    <summary className="flex cursor-pointer list-none flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">

                                        <div className="min-w-0">
                                            <h3 className="font-medium text-[var(--color-text)]">
                                                {item.displayName}
                                            </h3>

                                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                {t("confirmations.places", {
                                                    count: item.maxAttendees
                                                })}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3">

                                            <span className="text-sm text-[var(--color-text-muted)]">
                                                {t("confirmations.attendeesCount", {
                                                    count: attendees.length
                                                })}
                                            </span>

                                            <span className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(status)}`}>
                                                {getStatusLabel(status)}
                                            </span>

                                            <span className="text-[var(--color-text-muted)] transition-transform group-open:rotate-180">
                                                ↓
                                            </span>

                                        </div>

                                    </summary>

                                    <div className="space-y-5 border-t border-[var(--color-border)] p-5">

                                        <div className="grid gap-4 sm:grid-cols-2">

                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                                                    {t("confirmations.responseDate")}
                                                </p>

                                                <p className="mt-1 text-sm text-[var(--color-text)]">
                                                    {formatDate(item.rsvp?.submittedAt)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                                                    {t("confirmations.invitationStatus")}
                                                </p>

                                                <p className="mt-1 text-sm text-[var(--color-text)]">
                                                    {item.isActive
                                                        ? t("confirmations.active")
                                                        : t("confirmations.inactive")}
                                                </p>
                                            </div>

                                        </div>

                                        {status === "ACCEPTED" && (
                                            <div className="space-y-3">

                                                <h4 className="font-serif text-xl text-[var(--color-primary)]">
                                                    {t("confirmations.attendeesTitle")}
                                                </h4>

                                                {attendees.map((attendee, index) => (
                                                    <div
                                                        key={attendee.id}
                                                        className="rounded-xl bg-[var(--color-background)] p-4"
                                                    >
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <p className="font-medium text-[var(--color-text)]">
                                                                {attendee.firstName} {attendee.lastName}
                                                            </p>

                                                            {attendee.isChild && (
                                                                <span className="rounded-full bg-[var(--color-surface-secondary)] px-2 py-1 text-xs text-[var(--color-primary)]">
                                                                    {t("confirmations.child")}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {attendee.dietaryRequirements && (
                                                            <div className="mt-3">
                                                                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                                                                    {t("confirmations.dietary")}
                                                                </p>

                                                                <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--color-text)]">
                                                                    {attendee.dietaryRequirements}
                                                                </p>
                                                            </div>
                                                        )}

                                                        <span className="sr-only">
                                                            {index + 1}
                                                        </span>
                                                    </div>
                                                ))}

                                            </div>
                                        )}

                                        {item.rsvp?.message && (
                                            <div>
                                                <h4 className="font-serif text-xl text-[var(--color-primary)]">
                                                    {t("confirmations.message")}
                                                </h4>

                                                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-[var(--color-background)] p-4 text-sm text-[var(--color-text)]">
                                                    {item.rsvp.message}
                                                </p>
                                            </div>
                                        )}

                                        {!item.rsvp && (
                                            <p className="text-sm text-[var(--color-text-muted)]">
                                                {t("confirmations.noResponse")}
                                            </p>
                                        )}

                                        {status === "DECLINED" && (
                                            <p className="text-sm text-[var(--color-text-muted)]">
                                                {t("confirmations.declinedMessage")}
                                            </p>
                                        )}

                                    </div>

                                </details>
                            );
                        })}

                    </div>

                )}

            </section>

            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={() => void loadConfirmations()}
                    className="secondary-button"
                >
                    {t("confirmations.refresh")}
                </button>
            </div>

        </div>
    );
}

function StatCard({
    label,
    value
}: {
    label: string;
    value: number;
}) {
    return (
        <div className="surface-card rounded-2xl p-5">
            <p className="text-sm text-[var(--color-text-muted)]">
                {label}
            </p>

            <p className="mt-2 font-serif text-4xl text-[var(--color-primary)]">
                {value}
            </p>
        </div>
    );
}