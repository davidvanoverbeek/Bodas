import { useState, type FormEvent } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { createInvitation } from "../../services/invitations.service";
import type { Invitation } from "./invitation.types";

interface CreateInvitationModalProps {
    onClose: () => void;
    onCreated: (invitation: Invitation) => void;
}

export default function CreateInvitationModal({
    onClose,
    onCreated
}: CreateInvitationModalProps) {
    const [displayName, setDisplayName] = useState("");
    const [maxAttendees, setMaxAttendees] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [invitationLink, setInvitationLink] = useState("");
    const [copied, setCopied] = useState(false);
    const { t: tc } = useTranslation("common");
    const { t, i18n } = useTranslation("invitations");

    // Crear invitación.
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            const result = await createInvitation({
                displayName: displayName.trim(),
                maxAttendees
            });

            // Construir enlace personalizado.
            const linkUrl = new URL(
                `/invitacion/${result.token}`,
                window.location.origin
            );

            linkUrl.searchParams.set(
                "lng",
                i18n.resolvedLanguage === "nl" ? "nl" : "es"
            );

            const link = linkUrl.toString();

            setInvitationLink(link);

            // Actualizar el listado del panel.
            onCreated(result.invitation);

        } catch (error) {

            if (axios.isAxiosError(error)) {
                setError(
                    !error.response
                        ? tc("connectionError")
                        : t("modal.createError")
                );
            } else {
                setError(tc("unexpectedError"));
            }

        } finally {
            setLoading(false);
        }
    }

    // Copiar enlace.
    async function copyLink() {
        try {
            await navigator.clipboard.writeText(invitationLink);

            setCopied(true);

        } catch {
            setError(t("modal.copyError"));
        }
    }

    // Mensaje de WhatsApp traducido.
    const whatsappMessage = encodeURIComponent(
        t("whatsappMessage", {
            link: invitationLink
        })
    );

    const whatsappUrl = `https://wa.me/?text=${whatsappMessage}`;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !loading
                ) {
                    onClose();
                }
            }}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-invitation-title"
                className="w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl"
            >

                {/* Cabecera */}
                <div className="mb-7 flex items-start justify-between">

                    <div>

                        <p className="text-xs font-semibold uppercase tracking-wider text-[#718675]">
                            {t("modal.eyebrow")}
                        </p>

                        <h2
                            id="create-invitation-title"
                            className="mt-2 text-2xl font-serif text-stone-800"
                        >
                            {invitationLink
                                ? t("modal.successTitle")
                                : t("modal.title")}
                        </h2>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label={tc("close")}
                        className="text-2xl text-stone-400 hover:text-stone-700"
                    >
                        ×
                    </button>

                </div>

                {!invitationLink ? (

                    /* FORMULARIO */
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        {/* Nombre */}
                        <div>

                            <label
                                htmlFor="displayName"
                                className="mb-2 block text-sm font-medium text-stone-700"
                            >
                                {t("modal.nameLabel")}
                            </label>

                            <input
                                id="displayName"
                                type="text"
                                value={displayName}
                                onChange={(event) =>
                                    setDisplayName(event.target.value)
                                }
                                placeholder={t("modal.namePlaceholder")}
                                minLength={2}
                                maxLength={120}
                                required
                                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-[#718675] focus:ring-2 focus:ring-[#718675]/20"
                            />

                            <p className="mt-2 text-xs text-stone-400">
                                {t("modal.nameHelp")}
                            </p>

                        </div>

                        {/* Plazas */}
                        <div>

                            <label
                                htmlFor="maxAttendees"
                                className="mb-2 block text-sm font-medium text-stone-700"
                            >
                                {t("modal.placesLabel")}
                            </label>

                            <input
                                id="maxAttendees"
                                type="number"
                                min={1}
                                max={200}
                                step={1}
                                value={maxAttendees}
                                onChange={(event) =>
                                    setMaxAttendees(Number(event.target.value))
                                }
                                required
                                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-[#718675] focus:ring-2 focus:ring-[#718675]/20"
                            />

                            <p className="mt-2 text-xs text-stone-400">
                                {t("modal.placesHelp")}
                            </p>

                        </div>

                        {/* Error */}
                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        {/* Botones */}
                        <div className="flex gap-3 pt-3">

                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                className="flex-1 rounded-xl border border-stone-200 px-4 py-3 text-sm font-medium text-stone-600 hover:bg-stone-50"
                            >
                                {tc("cancel")}
                            </button>

                            <button
                                type="submit"
                                disabled={
                                    loading ||
                                    displayName.trim().length < 2 ||
                                    !Number.isInteger(maxAttendees) ||
                                    maxAttendees < 1 ||
                                    maxAttendees > 200
                                }
                                className="flex-1 rounded-xl bg-[#718675] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#596f5e] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading
                                    ? t("modal.creating")
                                    : t("modal.create")}
                            </button>

                        </div>

                    </form>

                ) : (

                    /* INVITACIÓN CREADA */
                    <div className="space-y-5">

                        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">

                            <div className="flex items-center gap-2 text-emerald-800">

                                <span className="text-xl">✓</span>

                                <p className="font-medium">
                                    {t("modal.successMessage")}
                                </p>

                            </div>

                            <p className="mt-2 text-sm text-emerald-700">
                                {t("modal.shareDescription")}
                            </p>

                        </div>

                        {/* Enlace */}
                        <div>

                            <label
                                htmlFor="invitationLink"
                                className="mb-2 block text-sm font-medium text-stone-700"
                            >
                                {t("modal.linkLabel")}
                            </label>

                            <input
                                id="invitationLink"
                                type="text"
                                readOnly
                                value={invitationLink}
                                onFocus={(event) => event.target.select()}
                                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-600 outline-none"
                            />

                        </div>

                        {/* Error */}
                        {error && (
                            <p
                                role="alert"
                                className="text-sm text-red-600"
                            >
                                {error}
                            </p>
                        )}

                        {/* Copiar enlace */}
                        <button
                            type="button"
                            onClick={() => void copyLink()}
                            className="w-full rounded-xl border border-stone-200 px-4 py-3 font-medium text-stone-700 transition hover:bg-stone-50"
                        >
                            {copied
                                ? `✓ ${t("modal.copied")}`
                                : t("modal.copy")}
                        </button>

                        {/* WhatsApp */}
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full rounded-xl bg-[#718675] px-4 py-3 text-center font-medium text-white transition hover:bg-[#596f5e]"
                        >
                            {t("modal.whatsapp")}
                        </a>

                        <p className="text-xs leading-relaxed text-amber-700">
                            {t("modal.tokenWarning")}
                        </p>

                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full pt-2 text-sm text-stone-500 hover:text-stone-800"
                        >
                            {tc("close")}
                        </button>

                    </div>

                )}

            </div>

        </div>
    );
}