import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";

import CreateInvitationModal from "./CreateInvitationModal";
import EditInvitationModal from "./EditInvitationModal";

import {
    getInvitations,
    deactivateInvitation,
    updateInvitation,
    permanentlyDeleteInvitation,
    regenerateInvitationLink
} from "../../services/invitations.service";

import { useAuth } from "../auth/AuthContext";

import type {
    Invitation,
    RSVPStatus
} from "./invitation.types";


function getStatusStyles(status: RSVPStatus | undefined) {
    switch (status) {
        case "ACCEPTED":
            return "bg-[var(--color-primary)]/10 text-[var(--color-primary)]";
        case "DECLINED":
            return "bg-rose-50 text-rose-700";
        default:
            return "bg-amber-50 text-amber-800";
    }
}


export default function InvitationsPage() {
    const [invitations, setInvitations] = useState<Invitation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");

    const [showCreateModal, setShowCreateModal] = useState(false);

    const [editingInvitation, setEditingInvitation] =
        useState<Invitation | null>(null);

    const [sharingInvitation, setSharingInvitation] =
        useState<Invitation | null>(null);

    const [sharingLink, setSharingLink] = useState("");
    const [copied, setCopied] = useState(false);

    const [processingId, setProcessingId] = useState<string | null>(null);

    const { wedding } = useAuth();

    const { t, i18n } = useTranslation("invitations");
    const { t: tc } = useTranslation("common");


    function getStatusLabel(status: RSVPStatus | undefined) {
        switch (status) {
            case "ACCEPTED":
                return t("confirmed");
            case "DECLINED":
                return t("declined");
            default:
                return t("waiting");
        }
    }


    const loadInvitations = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getInvitations();
            setInvitations(data);
        } catch (error) {
            if (axios.isAxiosError(error) && !error.response) {
                setError(tc("connectionError"));
            } else {
                setError(t("loadError"));
            }
        } finally {
            setLoading(false);
        }
    }, [t, tc]);


    useEffect(() => {
        void loadInvitations();
    }, [loadInvitations]);


    function handleInvitationCreated(invitation: Invitation) {
        setInvitations((current) => [
            invitation,
            ...current
        ]);
    }


    function handleInvitationUpdated(updated: Invitation) {
        setInvitations((current) =>
            current.map((invitation) =>
                invitation.id === updated.id
                    ? updated
                    : invitation
            )
        );
    }


    async function handleToggleActive(invitation: Invitation) {
        const confirmationMessage = invitation.isActive
            ? t("actions.confirmDeactivate", {
                name: invitation.displayName
            })
            : t("actions.confirmActivate", {
                name: invitation.displayName
            });

        if (!window.confirm(confirmationMessage)) {
            return;
        }

        setProcessingId(invitation.id);
        setActionError("");

        try {
            const updated = invitation.isActive
                ? await deactivateInvitation(invitation.id)
                : await updateInvitation(
                    invitation.id,
                    { isActive: true }
                );

            handleInvitationUpdated(updated);

        } catch (error) {
            if (axios.isAxiosError(error) && !error.response) {
                setActionError(tc("connectionError"));
            } else if (
                axios.isAxiosError(error) &&
                error.response?.status === 401
            ) {
                setActionError(tc("sessionExpired"));
            } else {
                setActionError(t("actions.statusError"));
            }
        } finally {
            setProcessingId(null);
        }
    }


    async function handlePermanentDelete(invitation: Invitation) {
        const confirmationMessage = t("actions.confirmDelete", {
            name: invitation.displayName
        });

        if (!window.confirm(confirmationMessage)) {
            return;
        }

        setProcessingId(invitation.id);
        setActionError("");

        try {
            await permanentlyDeleteInvitation(invitation.id);

            setInvitations((current) =>
                current.filter((item) => item.id !== invitation.id)
            );

        } catch (error) {
            if (axios.isAxiosError(error) && !error.response) {
                setActionError(tc("connectionError"));
            } else if (
                axios.isAxiosError(error) &&
                error.response?.status === 401
            ) {
                setActionError(tc("sessionExpired"));
            } else if (
                axios.isAxiosError(error) &&
                error.response?.status === 404
            ) {
                setActionError(t("actions.notFound"));
                await loadInvitations();
            } else {
                setActionError(t("actions.deleteError"));
            }
        } finally {
            setProcessingId(null);
        }
    }


    async function handleShareInvitation(invitation: Invitation) {
        const confirmationMessage = t("share.confirmRegenerate", {
            name: invitation.displayName
        });

        if (!window.confirm(confirmationMessage)) {
            return;
        }

        setProcessingId(invitation.id);
        setActionError("");
        setSharingLink("");
        setCopied(false);

        try {
            const result = await regenerateInvitationLink(invitation.id);

            const linkUrl = new URL(
                `/invitacion/${result.token}`,
                window.location.origin
            );

            linkUrl.searchParams.set(
                "lng",
                i18n.resolvedLanguage === "nl" ? "nl" : "es"
            );

            setSharingInvitation(invitation);
            setSharingLink(linkUrl.toString());

        } catch (error) {
            if (axios.isAxiosError(error) && !error.response) {
                setActionError(tc("connectionError"));
            } else if (
                axios.isAxiosError(error) &&
                error.response?.status === 401
            ) {
                setActionError(tc("sessionExpired"));
            } else if (
                axios.isAxiosError(error) &&
                error.response?.status === 404
            ) {
                setActionError(t("actions.notFound"));
                await loadInvitations();
            } else {
                setActionError(t("share.generateError"));
            }
        } finally {
            setProcessingId(null);
        }
    }


    async function handleCopyLink() {
        try {
            await navigator.clipboard.writeText(sharingLink);
            setCopied(true);
        } catch {
            setActionError(t("share.copyError"));
        }
    }


    function closeShareModal() {
        setSharingInvitation(null);
        setSharingLink("");
        setCopied(false);
    }


    const whatsappMessage = sharingInvitation
        ? encodeURIComponent(
            t("share.whatsappMessage", {
                name: sharingInvitation.displayName,
                couple: wedding?.coupleNames ?? "",
                url: sharingLink
            })
        )
        : "";

    const whatsappUrl = `https://wa.me/?text=${whatsappMessage}`;


    const activeInvitations = invitations.filter(
        (invitation) => invitation.isActive
    );

    const totalInvitations = invitations.length;

    const acceptedInvitations = activeInvitations.filter(
        (invitation) => invitation.rsvp?.status === "ACCEPTED"
    ).length;

    const pendingInvitations = activeInvitations.filter(
        (invitation) =>
            !invitation.rsvp ||
            invitation.rsvp.status === "PENDING"
    ).length;

    const confirmedAttendees = activeInvitations.reduce(
        (total, invitation) => {
            if (invitation.rsvp?.status !== "ACCEPTED") {
                return total;
            }

            return total + invitation.rsvp._count.attendees;
        },
        0
    );


    const dateLocale =
        i18n.resolvedLanguage === "nl"
            ? "nl-NL"
            : "es-ES";


    return (
        <div className="space-y-8">

            {/* CABECERA */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm font-medium uppercase tracking-wider text-[var(--color-primary-light)]">
                        {t("eyebrow")}
                    </p>

                    <h1 className="mt-2 font-serif text-3xl text-[var(--color-primary)]">
                        {t("title")}
                    </h1>

                    <p className="mt-2 text-[var(--color-text-muted)]">
                        {t("description")}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="primary-button"
                >
                    + {t("newInvitation")}
                </button>
            </div>


            {/* ESTADÍSTICAS */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    title={t("totalInvitations")}
                    value={totalInvitations}
                />

                <SummaryCard
                    title={t("accepted")}
                    value={acceptedInvitations}
                    accent="primary"
                />

                <SummaryCard
                    title={t("pending")}
                    value={pendingInvitations}
                    accent="gold"
                />

                <SummaryCard
                    title={t("attendees")}
                    value={confirmedAttendees}
                    accent="secondary"
                />
            </div>


            {/* ERRORES */}
            {actionError && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {actionError}
                </div>
            )}


            {/* LISTADO */}
            <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">

                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-5">
                    <div>
                        <h2 className="font-serif text-xl text-[var(--color-primary)]">
                            {t("allInvitations")}
                        </h2>

                        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            {t("updatedList")}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => void loadInvitations()}
                        disabled={loading}
                        className="secondary-button px-4 py-2 text-sm disabled:opacity-50"
                    >
                        {tc("refresh")}
                    </button>
                </div>


                {loading ? (
                    <div className="py-16 text-center text-[var(--color-text-muted)]">
                        {t("loading")}
                    </div>
                ) : error ? (
                    <div
                        role="alert"
                        className="m-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
                    >
                        {error}
                    </div>
                ) : invitations.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <div className="mb-4 text-4xl text-[var(--color-primary-light)]">
                            ✉
                        </div>

                        <h3 className="font-serif text-xl text-[var(--color-primary)]">
                            {t("emptyTitle")}
                        </h3>

                        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                            {t("emptyDescription")}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-[var(--color-surface-secondary)] text-xs uppercase tracking-wider text-[var(--color-primary-light)]">
                                <tr>
                                    <th className="px-6 py-4 font-medium">
                                        {t("name")}
                                    </th>
                                    <th className="px-6 py-4 font-medium">
                                        {t("places")}
                                    </th>
                                    <th className="px-6 py-4 font-medium">
                                        {t("confirmedAttendees")}
                                    </th>
                                    <th className="px-6 py-4 font-medium">
                                        {t("status")}
                                    </th>
                                    <th className="px-6 py-4 font-medium">
                                        {t("active")}
                                    </th>
                                    <th className="px-6 py-4 font-medium">
                                        {t("actions.column")}
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--color-border)]">
                                {invitations.map((invitation) => {
                                    const status = invitation.rsvp?.status;

                                    const attendeeCount =
                                        status === "ACCEPTED"
                                            ? invitation.rsvp?._count.attendees ?? 0
                                            : 0;

                                    const isProcessing =
                                        processingId === invitation.id;

                                    return (
                                        <tr
                                            key={invitation.id}
                                            className={`transition hover:bg-[var(--color-background)] ${
                                                !invitation.isActive
                                                    ? "opacity-60"
                                                    : ""
                                            }`}
                                        >
                                            <td className="px-6 py-5">
                                                <p className="font-medium text-[var(--color-text)]">
                                                    {invitation.displayName}
                                                </p>

                                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                    {t("createdAt")}{" "}
                                                    {new Date(
                                                        invitation.createdAt
                                                    ).toLocaleDateString(dateLocale)}
                                                </p>
                                            </td>

                                            <td className="px-6 py-5 text-sm text-[var(--color-text)]">
                                                {invitation.maxAttendees}
                                            </td>

                                            <td className="px-6 py-5 text-sm text-[var(--color-text)]">
                                                {attendeeCount} / {invitation.maxAttendees}
                                            </td>

                                            <td className="px-6 py-5">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusStyles(status)}`}
                                                >
                                                    {getStatusLabel(status)}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5">
                                                <span
                                                    className={
                                                        invitation.isActive
                                                            ? "text-sm font-medium text-[var(--color-success)]"
                                                            : "text-sm text-[var(--color-text-muted)]"
                                                    }
                                                >
                                                    {invitation.isActive
                                                        ? t("activeYes")
                                                        : t("inactive")}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex flex-wrap items-center gap-2">

                                                    <button
                                                        type="button"
                                                        onClick={() => void handleShareInvitation(invitation)}
                                                        disabled={isProcessing || !invitation.isActive}
                                                        className="rounded-lg bg-[var(--color-primary)]/10 px-3 py-2 text-xs font-medium text-[var(--color-primary)] transition hover:bg-[var(--color-primary)]/20 disabled:cursor-not-allowed disabled:opacity-40"
                                                        title={!invitation.isActive ? t("share.inactiveTooltip") : undefined}
                                                    >
                                                        {isProcessing
                                                            ? tc("loading")
                                                            : t("actions.share")}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingInvitation(invitation)}
                                                        disabled={!invitation.isActive || isProcessing}
                                                        className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-medium text-[var(--color-primary)] transition hover:bg-[var(--color-surface-secondary)] disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        {t("actions.edit")}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => void handleToggleActive(invitation)}
                                                        disabled={isProcessing}
                                                        className={`rounded-lg px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                                            invitation.isActive
                                                                ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                                                                : "bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20"
                                                        }`}
                                                    >
                                                        {isProcessing
                                                            ? tc("loading")
                                                            : invitation.isActive
                                                                ? t("actions.deactivate")
                                                                : t("actions.activate")}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => void handlePermanentDelete(invitation)}
                                                        disabled={isProcessing}
                                                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        {isProcessing
                                                            ? tc("loading")
                                                            : t("actions.delete")}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>


            {/* MODAL CREAR */}
            {showCreateModal && (
                <CreateInvitationModal
                    onClose={() => setShowCreateModal(false)}
                    onCreated={handleInvitationCreated}
                />
            )}


            {/* MODAL EDITAR */}
            {editingInvitation && (
                <EditInvitationModal
                    invitation={editingInvitation}
                    onClose={() => setEditingInvitation(null)}
                    onUpdated={handleInvitationUpdated}
                />
            )}


            {/* MODAL COMPARTIR */}
            {sharingInvitation && sharingLink && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-primary)]/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeShareModal();
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="share-invitation-title"
                        className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 shadow-2xl"
                    >
                        <div className="mb-6 flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-light)]">
                                    {t("share.eyebrow")}
                                </p>

                                <h2
                                    id="share-invitation-title"
                                    className="mt-2 font-serif text-2xl text-[var(--color-primary)]"
                                >
                                    {t("share.title")}
                                </h2>

                                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                                    {sharingInvitation.displayName}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeShareModal}
                                aria-label={tc("close")}
                                className="text-2xl text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
                            >
                                ×
                            </button>
                        </div>

                        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <p className="text-sm leading-relaxed text-amber-900">
                                {t("share.warning")}
                            </p>
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="sharingLink"
                                className="block text-sm font-medium text-[var(--color-text)]"
                            >
                                {t("share.linkLabel")}
                            </label>

                            <input
                                id="sharingLink"
                                type="text"
                                readOnly
                                value={sharingLink}
                                onFocus={(event) => event.target.select()}
                                className="form-input text-sm"
                            />
                        </div>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            <button
                                type="button"
                                onClick={() => void handleCopyLink()}
                                className="secondary-button"
                            >
                                {copied
                                    ? `✓ ${t("share.copied")}`
                                    : t("share.copy")}
                            </button>

                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="primary-button text-center"
                            >
                                {t("share.whatsapp")}
                            </a>
                        </div>

                        <button
                            type="button"
                            onClick={closeShareModal}
                            className="mt-5 w-full text-sm text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
                        >
                            {tc("close")}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}


interface SummaryCardProps {
    title: string;
    value: number;
    accent?: "primary" | "gold" | "secondary";
}


function SummaryCard({
    title,
    value,
    accent = "primary"
}: SummaryCardProps) {
    const accentClasses = {
        primary: "text-[var(--color-primary)]",
        gold: "text-[var(--color-gold)]",
        secondary: "text-[var(--color-primary-light)]"
    };

    return (
        <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]">
            <p className="text-sm text-[var(--color-text-muted)]">
                {title}
            </p>

            <p className={`mt-3 text-3xl font-semibold ${accentClasses[accent]}`}>
                {value}
            </p>
        </article>
    );
}