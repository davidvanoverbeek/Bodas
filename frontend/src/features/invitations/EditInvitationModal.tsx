import { useState, type FormEvent } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { updateInvitation } from "../../services/invitations.service";
import type {
    Invitation,
    InvitationLanguage
} from "./invitation.types";

interface EditInvitationModalProps {
    invitation: Invitation;
    onClose: () => void;
    onUpdated: (invitation: Invitation) => void;
}

export default function EditInvitationModal({
    invitation,
    onClose,
    onUpdated
}: EditInvitationModalProps) {
    const [displayName, setDisplayName] = useState(
        invitation.displayName
    );

    const [maxAttendees, setMaxAttendees] = useState(
        invitation.maxAttendees
    );

    const [language, setLanguage] = useState<InvitationLanguage>(
        invitation.language
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const { t } = useTranslation("invitations");
    const { t: tc } = useTranslation("common");

    const confirmedAttendees =
        invitation.rsvp?.status === "ACCEPTED"
            ? invitation.rsvp._count.attendees
            : 0;

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            const updated = await updateInvitation(
                invitation.id,
                {
                    displayName: displayName.trim(),
                    maxAttendees,
                    language
                }
            );

            onUpdated(updated);
            onClose();

        } catch (error) {
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 409) {
                    setError(t("editModal.capacityError"));
                } else if (!error.response) {
                    setError(tc("connectionError"));
                } else {
                    setError(t("editModal.updateError"));
                }
            } else {
                setError(tc("unexpectedError"));
            }
        } finally {
            setLoading(false);
        }
    }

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
                aria-labelledby="edit-invitation-title"
                className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 shadow-2xl"
            >
                <div className="mb-7 flex items-start justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-light)]">
                            {t("modal.eyebrow")}
                        </p>

                        <h2
                            id="edit-invitation-title"
                            className="mt-2 font-serif text-2xl text-[var(--color-primary)]"
                        >
                            {t("editModal.title")}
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

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >
                    <div>
                        <label
                            htmlFor="editDisplayName"
                            className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                        >
                            {t("modal.nameLabel")}
                        </label>

                        <input
                            id="editDisplayName"
                            type="text"
                            value={displayName}
                            onChange={(event) =>
                                setDisplayName(event.target.value)
                            }
                            minLength={2}
                            maxLength={120}
                            required
                            className="form-input"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="editMaxAttendees"
                            className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                        >
                            {t("modal.placesLabel")}
                        </label>

                        <input
                            id="editMaxAttendees"
                            type="number"
                            min={Math.max(1, confirmedAttendees)}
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
                            {t("editModal.confirmedPlaces", {
                                count: confirmedAttendees
                            })}
                        </p>
                    </div>

                    <div>
                        <label
                            htmlFor="editInvitationLanguage"
                            className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                        >
                            {t("modal.languageLabel")}
                        </label>

                        <select
                            id="editInvitationLanguage"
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
                                maxAttendees < Math.max(1, confirmedAttendees) ||
                                maxAttendees > 200
                            }
                            className="primary-button flex-1 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading
                                ? t("editModal.saving")
                                : t("editModal.save")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}