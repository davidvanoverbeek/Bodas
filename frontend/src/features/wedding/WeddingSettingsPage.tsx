import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../auth/AuthContext";

import {
    getWedding,
    updateWedding,
} from "./wedding.service";

import type { Wedding } from "./wedding.types";

interface FormData {
    coupleNames: string;
    weddingDate: string;
    venueName: string;
    venueAddress: string;
}

const initialFormData: FormData = {
    coupleNames: "",
    weddingDate: "",
    venueName: "",
    venueAddress: "",
};

function formatDateForInput(date: string | null): string {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return [
        parsedDate.getFullYear(),
        String(parsedDate.getMonth() + 1).padStart(2, "0"),
        String(parsedDate.getDate()).padStart(2, "0"),
    ].join("-");
}

export default function WeddingSettingsPage() {
    const { t } = useTranslation("admin");
    const { updateWeddingData } = useAuth();

    const [wedding, setWedding] = useState<Wedding | null>(null);
    const [formData, setFormData] = useState<FormData>(initialFormData);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        async function loadWedding() {
            try {
                setLoading(true);
                setError("");

                const data = await getWedding();

                setWedding(data);

                setFormData({
                    coupleNames: data.coupleNames,
                    weddingDate: formatDateForInput(data.weddingDate),
                    venueName: data.venueName ?? "",
                    venueAddress: data.venueAddress ?? "",
                });
            } catch {
                setError(t("weddingLoadError"));
            } finally {
                setLoading(false);
            }
        }

        void loadWedding();
    }, [t]);

    function handleChange(
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (formData.coupleNames.trim().length < 2) {
            setError(t("weddingNamesValidation"));
            return;
        }

        try {
            setSaving(true);

            const updatedWedding = await updateWedding({
                coupleNames: formData.coupleNames.trim(),
                weddingDate: formData.weddingDate
                    ? new Date(
                        `${formData.weddingDate}T12:00:00`
                    ).toISOString()
                    : null,
                venueName: formData.venueName.trim() || null,
                venueAddress: formData.venueAddress.trim() || null,
            });

            setWedding(updatedWedding);

            updateWeddingData({
                id: updatedWedding.id,
                slug: updatedWedding.slug,
                coupleNames: updatedWedding.coupleNames
            });

            setFormData({
                coupleNames: updatedWedding.coupleNames,
                weddingDate: formatDateForInput(
                    updatedWedding.weddingDate
                ),
                venueName: updatedWedding.venueName ?? "",
                venueAddress: updatedWedding.venueAddress ?? "",
            });

            setSuccess(t("weddingSaveSuccess"));
        } catch {
            setError(t("weddingSaveError"));
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-[var(--color-text-muted)]">
                    {t("loading")}
                </p>
            </div>
        );
    }

    if (!wedding) {
        return (
            <div className="surface-card rounded-xl p-6">
                <p className="text-[var(--color-danger)]">
                    {error || t("weddingLoadError")}
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">

            <div>
                <h1 className="font-[var(--font-primary)] text-3xl font-semibold text-[var(--color-primary)]">
                    {t("weddingSettings")}
                </h1>

                <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                    {t("weddingSettingsDescription")}
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="surface-card space-y-6 rounded-xl p-6"
            >

                <div>
                    <label
                        htmlFor="coupleNames"
                        className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                    >
                        {t("coupleNames")}
                    </label>

                    <input
                        id="coupleNames"
                        name="coupleNames"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={formData.coupleNames}
                        onChange={handleChange}
                        className="form-input"
                        placeholder={t("coupleNamesPlaceholder")}
                    />
                </div>

                <div>
                    <label
                        htmlFor="weddingDate"
                        className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                    >
                        {t("weddingDate")}
                    </label>

                    <input
                        id="weddingDate"
                        name="weddingDate"
                        type="date"
                        value={formData.weddingDate}
                        onChange={handleChange}
                        className="form-input"
                    />
                </div>

                <div>
                    <label
                        htmlFor="venueName"
                        className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                    >
                        {t("venueName")}
                    </label>

                    <input
                        id="venueName"
                        name="venueName"
                        type="text"
                        maxLength={160}
                        value={formData.venueName}
                        onChange={handleChange}
                        className="form-input"
                        placeholder={t("venueNamePlaceholder")}
                    />
                </div>

                <div>
                    <label
                        htmlFor="venueAddress"
                        className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                    >
                        {t("venueAddress")}
                    </label>

                    <textarea
                        id="venueAddress"
                        name="venueAddress"
                        rows={3}
                        maxLength={300}
                        value={formData.venueAddress}
                        onChange={handleChange}
                        className="form-input resize-y"
                        placeholder={t("venueAddressPlaceholder")}
                    />
                </div>

                <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
                        {t("weddingSlug")}
                    </p>

                    <p className="mt-1 font-medium text-[var(--color-primary)]">
                        {wedding.slug}
                    </p>

                    <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                        {t("weddingSlugDescription")}
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-lg border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/10 p-3 text-sm text-[var(--color-danger)]"
                    >
                        {error}
                    </div>
                )}

                {success && (
                    <div
                        role="status"
                        className="rounded-lg border border-[var(--color-success)]/30 bg-[var(--color-success)]/10 p-3 text-sm text-[var(--color-success)]"
                    >
                        {success}
                    </div>
                )}

                <div className="flex justify-end border-t border-[var(--color-border)] pt-5">
                    <button
                        type="submit"
                        disabled={saving}
                        className="primary-button disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving
                            ? t("saving")
                            : t("saveChanges")}
                    </button>
                </div>

            </form>
        </div>
    );
}