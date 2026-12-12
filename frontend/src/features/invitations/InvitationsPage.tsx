import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";

import CreateInvitationModal from "./CreateInvitationModal";
import EditInvitationModal from "./EditInvitationModal";

import {
    getInvitations,
    deactivateInvitation,
    updateInvitation,
    permanentlyDeleteInvitation
} from "../../services/invitations.service";

import type {
    Invitation,
    RSVPStatus
} from "./invitation.types";


function getStatusStyles(status: RSVPStatus | undefined) {
    switch (status) {
        case "ACCEPTED":
            return "bg-emerald-50 text-emerald-700";

        case "DECLINED":
            return "bg-rose-50 text-rose-700";

        default:
            return "bg-amber-50 text-amber-700";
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

    const [processingId, setProcessingId] = useState<string | null>(null);

    const { t, i18n } = useTranslation("invitations");
    const { t: tc } = useTranslation("common");


    // =============================================
    // TRADUCIR ESTADOS
    // =============================================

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


    // =============================================
    // CARGAR INVITACIONES
    // =============================================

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


    // =============================================
    // CREAR INVITACIÓN
    // =============================================

    function handleInvitationCreated(invitation: Invitation) {
        setInvitations((current) => [
            invitation,
            ...current
        ]);
    }


    // =============================================
    // ACTUALIZAR INVITACIÓN EDITADA
    // =============================================

    function handleInvitationUpdated(updated: Invitation) {
        setInvitations((current) =>
            current.map((invitation) =>
                invitation.id === updated.id
                    ? updated
                    : invitation
            )
        );
    }


    // =============================================
    // ACTIVAR / DESACTIVAR INVITACIÓN
    // =============================================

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


    // =============================================
    // ELIMINAR DEFINITIVAMENTE
    // =============================================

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
                current.filter(
                    (item) => item.id !== invitation.id
                )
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


    // =============================================
    // ESTADÍSTICAS
    // =============================================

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


    // =============================================
    // FORMATO DE FECHA
    // =============================================

    const dateLocale =
        i18n.resolvedLanguage === "nl"
            ? "nl-NL"
            : "es-ES";


    // =============================================
    // RENDERIZADO
    // =============================================

    return (
        <div className="space-y-8">

            {/* CABECERA */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <p className="text-sm font-medium uppercase tracking-wider text-[#718675]">
                        {t("eyebrow")}
                    </p>

                    <h1 className="mt-2 text-3xl font-serif text-stone-800">
                        {t("title")}
                    </h1>

                    <p className="mt-2 text-stone-500">
                        {t("description")}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="rounded-xl bg-[#718675] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#596f5e]"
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
                />

                <SummaryCard
                    title={t("pending")}
                    value={pendingInvitations}
                />

                <SummaryCard
                    title={t("attendees")}
                    value={confirmedAttendees}
                />

            </div>


            {/* ERRORES */}
            {actionError && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
                >
                    {actionError}
                </div>
            )}


            {/* LISTADO */}
            <section className="overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-sm">

                {/* CABECERA TABLA */}
                <div className="flex items-center justify-between border-b border-stone-100 px-6 py-5">

                    <div>
                        <h2 className="font-serif text-xl text-stone-800">
                            {t("allInvitations")}
                        </h2>

                        <p className="mt-1 text-sm text-stone-400">
                            {t("updatedList")}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => void loadInvitations()}
                        disabled={loading}
                        className="rounded-lg border border-stone-200 px-4 py-2 text-sm text-stone-600 transition hover:bg-stone-50 disabled:opacity-50"
                    >
                        {tc("refresh")}
                    </button>

                </div>


                {/* CONTENIDO */}
                {loading ? (

                    <div className="py-16 text-center text-stone-500">
                        {t("loading")}
                    </div>

                ) : error ? (

                    <div
                        role="alert"
                        className="m-6 rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-700"
                    >
                        {error}
                    </div>

                ) : invitations.length === 0 ? (

                    <div className="px-6 py-16 text-center">

                        <div className="mb-4 text-4xl">
                            ✉
                        </div>

                        <h3 className="font-serif text-xl text-stone-700">
                            {t("emptyTitle")}
                        </h3>

                        <p className="mt-2 text-sm text-stone-400">
                            {t("emptyDescription")}
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-400">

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


                            <tbody className="divide-y divide-stone-100">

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
                                            className={`transition hover:bg-stone-50/70 ${
                                                !invitation.isActive
                                                    ? "opacity-60"
                                                    : ""
                                            }`}
                                        >

                                            {/* NOMBRE */}
                                            <td className="px-6 py-5">
                                                <p className="font-medium text-stone-800">
                                                    {invitation.displayName}
                                                </p>

                                                <p className="mt-1 text-xs text-stone-400">
                                                    {t("createdAt")}{" "}
                                                    {new Date(
                                                        invitation.createdAt
                                                    ).toLocaleDateString(dateLocale)}
                                                </p>
                                            </td>


                                            {/* PLAZAS */}
                                            <td className="px-6 py-5 text-sm text-stone-600">
                                                {invitation.maxAttendees}
                                            </td>


                                            {/* ASISTENTES */}
                                            <td className="px-6 py-5 text-sm text-stone-600">
                                                {attendeeCount} / {invitation.maxAttendees}
                                            </td>


                                            {/* ESTADO RSVP */}
                                            <td className="px-6 py-5">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusStyles(status)}`}
                                                >
                                                    {getStatusLabel(status)}
                                                </span>
                                            </td>


                                            {/* ACTIVA */}
                                            <td className="px-6 py-5">
                                                <span
                                                    className={
                                                        invitation.isActive
                                                            ? "text-emerald-700 text-sm"
                                                            : "text-stone-400 text-sm"
                                                    }
                                                >
                                                    {invitation.isActive
                                                        ? t("activeYes")
                                                        : t("inactive")}
                                                </span>
                                            </td>


                                            {/* ACCIONES */}
                                            <td className="px-6 py-5">

                                                <div className="flex flex-wrap items-center gap-2">

                                                    {/* EDITAR */}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setEditingInvitation(invitation)
                                                        }
                                                        disabled={
                                                            !invitation.isActive ||
                                                            isProcessing
                                                        }
                                                        className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-600 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        {t("actions.edit")}
                                                    </button>


                                                    {/* ACTIVAR / DESACTIVAR */}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            void handleToggleActive(invitation)
                                                        }
                                                        disabled={isProcessing}
                                                        className={`rounded-lg px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                                            invitation.isActive
                                                                ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                                                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                                        }`}
                                                    >
                                                        {isProcessing
                                                            ? tc("loading")
                                                            : invitation.isActive
                                                                ? t("actions.deactivate")
                                                                : t("actions.activate")}
                                                    </button>


                                                    {/* ELIMINAR DEFINITIVAMENTE */}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            void handlePermanentDelete(invitation)
                                                        }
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

        </div>
    );
}


// =============================================
// COMPONENTE TARJETA DE ESTADÍSTICAS
// =============================================

interface SummaryCardProps {
    title: string;
    value: number;
}

function SummaryCard({ title, value }: SummaryCardProps) {
    return (
        <article className="rounded-2xl border border-stone-100 bg-white p-5 shadow-sm">

            <p className="text-sm text-stone-500">
                {title}
            </p>

            <p className="mt-3 text-3xl font-semibold text-stone-800">
                {value}
            </p>

        </article>
    );
}
