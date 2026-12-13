import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../auth/AuthContext";

import {
    getWedding,
    updateWedding,
} from "./wedding.service";

import type {
    Wedding,
    UpdateWeddingInput,
} from "./wedding.types";


interface FormData {
    coupleNames: string;

    ceremonyDate: string;
    ceremonyTime: string;
    ceremonyVenueName: string;
    ceremonyVenueAddress: string;

    receptionDate: string;
    receptionTime: string;
    receptionVenueName: string;
    receptionVenueAddress: string;

    rsvpDeadline: string;
    invitationMessage: string;
}


const initialFormData: FormData = {
    coupleNames: "",

    ceremonyDate: "",
    ceremonyTime: "",
    ceremonyVenueName: "",
    ceremonyVenueAddress: "",

    receptionDate: "",
    receptionTime: "",
    receptionVenueName: "",
    receptionVenueAddress: "",

    rsvpDeadline: "",
    invitationMessage: "",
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


function formatDateForApi(date: string): string | null {
    if (!date) return null;

    return new Date(`${date}T12:00:00`).toISOString();
}


function getFormData(wedding: Wedding): FormData {
    return {
        coupleNames: wedding.coupleNames,

        ceremonyDate: formatDateForInput(wedding.ceremonyDate),
        ceremonyTime: wedding.ceremonyTime ?? "",
        ceremonyVenueName: wedding.ceremonyVenueName ?? "",
        ceremonyVenueAddress: wedding.ceremonyVenueAddress ?? "",

        receptionDate: formatDateForInput(wedding.receptionDate),
        receptionTime: wedding.receptionTime ?? "",
        receptionVenueName: wedding.receptionVenueName ?? "",
        receptionVenueAddress: wedding.receptionVenueAddress ?? "",

        rsvpDeadline: formatDateForInput(wedding.rsvpDeadline),
        invitationMessage: wedding.invitationMessage ?? "",
    };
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
                setFormData(getFormData(data));

            } catch {
                setError(t("weddingLoadError"));

            } finally {
                setLoading(false);
            }
        }

        void loadWedding();

    }, [t]);


    function handleChange(
        event: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement
        >
    ) {

        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    }


    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        setError("");
        setSuccess("");

        if (formData.coupleNames.trim().length < 2) {
            setError(t("weddingNamesValidation"));
            return;
        }

        try {

            setSaving(true);

            const payload: UpdateWeddingInput = {

                coupleNames: formData.coupleNames.trim(),

                ceremonyDate: formatDateForApi(formData.ceremonyDate),
                ceremonyTime: formData.ceremonyTime || null,
                ceremonyVenueName: formData.ceremonyVenueName.trim() || null,
                ceremonyVenueAddress: formData.ceremonyVenueAddress.trim() || null,

                receptionDate: formatDateForApi(formData.receptionDate),
                receptionTime: formData.receptionTime || null,
                receptionVenueName: formData.receptionVenueName.trim() || null,
                receptionVenueAddress: formData.receptionVenueAddress.trim() || null,

                rsvpDeadline: formatDateForApi(formData.rsvpDeadline),
                invitationMessage: formData.invitationMessage.trim() || null,
            };

            const updatedWedding = await updateWedding(payload);

            setWedding(updatedWedding);
            setFormData(getFormData(updatedWedding));

            updateWeddingData({
                id: updatedWedding.id,
                slug: updatedWedding.slug,
                coupleNames: updatedWedding.coupleNames,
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

            {/* Cabecera */}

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
                className="space-y-6"
            >

                {/* DATOS DE LA PAREJA */}

                <section className="surface-card space-y-5 rounded-xl p-6">

                    <div>
                        <h2 className="text-xl font-semibold text-[var(--color-primary)]">
                            {t("weddingCoupleSection")}
                        </h2>

                        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            {t("weddingCoupleDescription")}
                        </p>
                    </div>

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

                </section>


                {/* CEREMONIA */}

                <section className="surface-card space-y-5 rounded-xl p-6">

                    <div>
                        <h2 className="text-xl font-semibold text-[var(--color-primary)]">
                            {t("ceremonySection")}
                        </h2>

                        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            {t("ceremonyDescription")}
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">

                        <div>
                            <label
                                htmlFor="ceremonyDate"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                            >
                                {t("ceremonyDate")}
                            </label>

                            <input
                                id="ceremonyDate"
                                name="ceremonyDate"
                                type="date"
                                value={formData.ceremonyDate}
                                onChange={handleChange}
                                className="form-input"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="ceremonyTime"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                            >
                                {t("ceremonyTime")}
                            </label>

                            <input
                                id="ceremonyTime"
                                name="ceremonyTime"
                                type="time"
                                value={formData.ceremonyTime}
                                onChange={handleChange}
                                className="form-input"
                            />
                        </div>

                    </div>

                    <div>
                        <label
                            htmlFor="ceremonyVenueName"
                            className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                        >
                            {t("ceremonyVenueName")}
                        </label>

                        <input
                            id="ceremonyVenueName"
                            name="ceremonyVenueName"
                            type="text"
                            maxLength={160}
                            value={formData.ceremonyVenueName}
                            onChange={handleChange}
                            className="form-input"
                            placeholder={t("venueNamePlaceholder")}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="ceremonyVenueAddress"
                            className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                        >
                            {t("ceremonyVenueAddress")}
                        </label>

                        <textarea
                            id="ceremonyVenueAddress"
                            name="ceremonyVenueAddress"
                            rows={3}
                            maxLength={300}
                            value={formData.ceremonyVenueAddress}
                            onChange={handleChange}
                            className="form-input resize-y"
                            placeholder={t("venueAddressPlaceholder")}
                        />
                    </div>

                </section>


                {/* CELEBRACIÓN */}

                <section className="surface-card space-y-5 rounded-xl p-6">

                    <div>
                        <h2 className="text-xl font-semibold text-[var(--color-primary)]">
                            {t("receptionSection")}
                        </h2>

                        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            {t("receptionDescription")}
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">

                        <div>
                            <label
                                htmlFor="receptionDate"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                            >
                                {t("receptionDate")}
                            </label>

                            <input
                                id="receptionDate"
                                name="receptionDate"
                                type="date"
                                value={formData.receptionDate}
                                onChange={handleChange}
                                className="form-input"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="receptionTime"
                                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                            >
                                {t("receptionTime")}
                            </label>

                            <input
                                id="receptionTime"
                                name="receptionTime"
                                type="time"
                                value={formData.receptionTime}
                                onChange={handleChange}
                                className="form-input"
                            />
                        </div>

                    </div>

                    <div>
                        <label
                            htmlFor="receptionVenueName"
                            className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                        >
                            {t("receptionVenueName")}
                        </label>

                        <input
                            id="receptionVenueName"
                            name="receptionVenueName"
                            type="text"
                            maxLength={160}
                            value={formData.receptionVenueName}
                            onChange={handleChange}
                            className="form-input"
                            placeholder={t("venueNamePlaceholder")}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="receptionVenueAddress"
                            className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                        >
                            {t("receptionVenueAddress")}
                        </label>

                        <textarea
                            id="receptionVenueAddress"
                            name="receptionVenueAddress"
                            rows={3}
                            maxLength={300}
                            value={formData.receptionVenueAddress}
                            onChange={handleChange}
                            className="form-input resize-y"
                            placeholder={t("venueAddressPlaceholder")}
                        />
                    </div>

                </section>


                {/* CONFIRMACIÓN */}

                <section className="surface-card space-y-5 rounded-xl p-6">

                    <div>
                        <h2 className="text-xl font-semibold text-[var(--color-primary)]">
                            {t("rsvpSettingsSection")}
                        </h2>

                        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            {t("rsvpSettingsDescription")}
                        </p>
                    </div>

                    <div>
                        <label
                            htmlFor="rsvpDeadline"
                            className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                        >
                            {t("rsvpDeadline")}
                        </label>

                        <input
                            id="rsvpDeadline"
                            name="rsvpDeadline"
                            type="date"
                            value={formData.rsvpDeadline}
                            onChange={handleChange}
                            className="form-input"
                        />
                    </div>

                </section>


                {/* MENSAJE PERSONALIZADO */}

                <section className="surface-card space-y-5 rounded-xl p-6">

                    <div>
                        <h2 className="text-xl font-semibold text-[var(--color-primary)]">
                            {t("invitationMessageSection")}
                        </h2>

                        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            {t("invitationMessageDescription")}
                        </p>
                    </div>

                    <div>
                        <label
                            htmlFor="invitationMessage"
                            className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                        >
                            {t("invitationMessage")}
                        </label>

                        <textarea
                            id="invitationMessage"
                            name="invitationMessage"
                            rows={5}
                            maxLength={1200}
                            value={formData.invitationMessage}
                            onChange={handleChange}
                            className="form-input resize-y"
                            placeholder={t("invitationMessagePlaceholder")}
                        />

                        <p className="mt-1 text-right text-xs text-[var(--color-text-muted)]">
                            {formData.invitationMessage.length}/1200
                        </p>
                    </div>

                </section>


                {/* IDENTIFICADOR */}

                <section className="surface-card rounded-xl p-6">

                    <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
                        {t("weddingSlug")}
                    </p>

                    <p className="mt-1 font-medium text-[var(--color-primary)]">
                        {wedding.slug}
                    </p>

                    <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                        {t("weddingSlugDescription")}
                    </p>

                </section>


                {/* MENSAJES */}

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


                {/* GUARDAR */}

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