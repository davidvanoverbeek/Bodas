import { useState, type FormEvent } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { updateInvitation } from "../../services/invitations.service";
import type { Invitation } from "./invitation.types";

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
                    maxAttendees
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
                aria-labelledby="edit-invitation-title"
                className="w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl"
            >

                {/* Cabecera */}
                <div className="mb-7 flex items-start justify-between">

                    <div>

                        <p className="text-xs font-semibold uppercase tracking-wider text-[#718675]">
                            {t("modal.eyebrow")}
                        </p>

                        <h2
                            id="edit-invitation-title"
                            className="mt-2 text-2xl font-serif text-stone-800"
                        >
                            {t("editModal.title")}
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

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    {/* Nombre */}
                    <div>

                        <label
                            htmlFor="editDisplayName"
                            className="mb-2 block text-sm font-medium text-stone-700"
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
                            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-[#718675] focus:ring-2 focus:ring-[#718675]/20"
                        />

                    </div>

                    {/* Plazas */}
                    <div>

                        <label
                            htmlFor="editMaxAttendees"
                            className="mb-2 block text-sm font-medium text-stone-700"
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
                            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-[#718675] focus:ring-2 focus:ring-[#718675]/20"
                        />

                        <p className="mt-2 text-xs text-stone-400">
                            {t("editModal.confirmedPlaces", {
                                count: confirmedAttendees
                            })}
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
                                maxAttendees < Math.max(1, confirmedAttendees) ||
                                maxAttendees > 200
                            }
                            className="flex-1 rounded-xl bg-[#718675] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#596f5e] disabled:cursor-not-allowed disabled:opacity-50"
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