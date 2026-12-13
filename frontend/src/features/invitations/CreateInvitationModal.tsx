import { useState, type FormEvent } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { createInvitation } from "../../services/invitations.service";
import type {
    Invitation,
    InvitationLanguage
} from "./invitation.types";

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
    const [language, setLanguage] = useState<InvitationLanguage>("es");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [invitationLink, setInvitationLink] = useState("");
    const [copied, setCopied] = useState(false);

    const { t: tc } = useTranslation("common");
    const { t } = useTranslation("invitations");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            const result = await createInvitation({
                displayName: displayName.trim(),
                maxAttendees,
                language
            });

            const linkUrl = new URL(
                `/invitacion/${result.token}`,
                window.location.origin
            );

            linkUrl.searchParams.set("lng", language);

            const link = linkUrl.toString();

            setInvitationLink(link);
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

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(invitationLink);
            setCopied(true);
        } catch {
            setError(t("modal.copyError"));
        }
    }

    const whatsappMessage = encodeURIComponent(
        t("whatsappMessage", {
            name: displayName,
            url: invitationLink,
            lng: language
        })
    );

    const whatsappUrl = `https://wa.me/?text=${whatsappMessage}`;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-primary)]/40 p-4 backdrop-blur-sm"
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
                className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 shadow-2xl"
            >
                <div className="mb-7 flex items-start justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-light)]">
                            {t("modal.eyebrow")}
                        </p>

                        <h2
                            id="create-invitation-title"
                            className="mt-2 font-serif text-2xl text-[var(--color-primary)]"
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
                        className="text-2xl text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
                    >
                        ×
                    </button>
                </div>

                {!invitationLink ? (
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >
                        <div>
                            <label
                                htmlFor="displayName"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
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
                                className="form-input"
                            />

                            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                                {t("modal.nameHelp")}
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="maxAttendees"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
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
                                className="form-input"
                            />

                            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                                {t("modal.placesHelp")}
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="invitationLanguage"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                            >
                                {t("modal.languageLabel")}
                            </label>

                            <select
                                id="invitationLanguage"
                                value={language}
                                onChange={(event) =>
                                    setLanguage(
                                        event.target.value as InvitationLanguage
                                    )
                                }
                                className="form-input"
                            >
                                <option value="es">🇪🇸 Español</option>
                                <option value="nl">🇳🇱 Nederlands</option>
                            </select>

                            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                                {t("modal.languageHelp")}
                            </p>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        <div className="flex gap-3 pt-3">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                className="secondary-button flex-1"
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
                                className="primary-button flex-1 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading
                                    ? t("modal.creating")
                                    : t("modal.create")}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="space-y-5">
                        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                            <div className="flex items-center gap-2 text-[var(--color-primary)]">
                                <span className="text-xl">✓</span>

                                <p className="font-medium">
                                    {t("modal.successMessage")}
                                </p>
                            </div>

                            <p className="mt-2 text-sm text-[var(--color-text)]">
                                {t("modal.shareDescription")}
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="invitationLink"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                            >
                                {t("modal.linkLabel")}
                            </label>

                            <input
                                id="invitationLink"
                                type="text"
                                readOnly
                                value={invitationLink}
                                onFocus={(event) => event.target.select()}
                                className="form-input text-sm"
                            />
                        </div>

                        {error && (
                            <p
                                role="alert"
                                className="text-sm text-red-600"
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="button"
                            onClick={() => void copyLink()}
                            className="secondary-button w-full"
                        >
                            {copied
                                ? `✓ ${t("modal.copied")}`
                                : t("modal.copy")}
                        </button>

                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="primary-button block w-full text-center"
                        >
                            {t("modal.whatsapp")}
                        </a>

                        <p className="text-xs leading-relaxed text-[var(--color-gold)]">
                            {t("modal.tokenWarning")}
                        </p>

                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full pt-2 text-sm text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
                        >
                            {tc("close")}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}