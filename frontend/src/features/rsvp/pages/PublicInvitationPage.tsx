import {
    useCallback,
    useEffect,
    useState,
    type FormEvent
} from "react";

import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import axios from "axios";
import WeddingEnvelope from "../components/WeddingEnvelope";

import {
    getPublicInvitation,
    submitPublicRSVP
} from "../../../services/public-invitations.service";

import LanguageSwitcher from "../../../components/common/LanguageSwitcher";

import type {
    PublicInvitation,
    RSVPAttendeeInput,
    SubmitRSVPInput
} from "../rsvp.types";

interface AttendeeForm {
    firstName: string;
    lastName: string;
    dietaryRequirements: string;
    isChild: boolean;
}

const createEmptyAttendee = (): AttendeeForm => ({
    firstName: "",
    lastName: "",
    dietaryRequirements: "",
    isChild: false
});

export default function PublicInvitationPage() {

    const { token } = useParams<{ token: string }>();
    const { t, i18n } = useTranslation("public");

    const [invitation, setInvitation] =
        useState<PublicInvitation | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [status, setStatus] = useState<
        "ACCEPTED" | "DECLINED" | null
    >(null);
    const [attendees, setAttendees] = useState<AttendeeForm[]>([
        createEmptyAttendee()
    ]);
    const [message, setMessage] = useState("");
    const [envelopeOpened, setEnvelopeOpened] = useState(false);

    // =============================================
    // CARGAR INVITACIÓN
    // =============================================

    const loadInvitation = useCallback(async () => {

        if (!token) {
            setError(t("notFound"));
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {

            const data = await getPublicInvitation(token);

            setInvitation(data);

            if (
                data.rsvp?.status === "ACCEPTED" ||
                data.rsvp?.status === "DECLINED"
            ) {
                setStatus(data.rsvp.status);
            }

            if (
                data.rsvp?.status === "ACCEPTED" &&
                data.rsvp.attendees.length > 0
            ) {
                setAttendees(
                    data.rsvp.attendees.map((attendee) => ({
                        firstName: attendee.firstName,
                        lastName: attendee.lastName,
                        dietaryRequirements: "",
                        isChild: attendee.isChild
                    }))
                );
            }

            setMessage(data.rsvp?.message ?? "");

        } catch (error) {

            if (axios.isAxiosError(error)) {
                if (error.response?.status === 404) {
                    setError(t("notFound"));
                } else if (!error.response) {
                    setError(t("connectionError"));
                } else {
                    setError(t("loadError"));
                }
            } else {
                setError(t("loadError"));
            }

        } finally {
            setLoading(false);
        }

    }, [token, t]);


    useEffect(() => {
        void loadInvitation();
    }, [loadInvitation]);


    // =============================================
    // MODIFICAR ASISTENTES
    // =============================================

    function updateAttendee(
        index: number,
        field: keyof AttendeeForm,
        value: string | boolean
    ) {

        setAttendees((current) =>
            current.map((attendee, currentIndex) =>
                currentIndex === index
                    ? {
                        ...attendee,
                        [field]: value
                    }
                    : attendee
            )
        );
    }


    function addAttendee() {

        if (!invitation) return;

        if (attendees.length >= invitation.maxAttendees) {
            return;
        }

        setAttendees((current) => [
            ...current,
            createEmptyAttendee()
        ]);
    }


    function removeAttendee(index: number) {

        if (attendees.length <= 1) return;

        setAttendees((current) =>
            current.filter((_, currentIndex) =>
                currentIndex !== index
            )
        );
    }


    // =============================================
    // ENVIAR RESPUESTA RSVP
    // =============================================

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (!token || !invitation || !status) {
            setError(t("chooseResponse"));
            return;
        }

        if (
            status === "ACCEPTED" &&
            attendees.length > invitation.maxAttendees
        ) {
            setError(t("tooManyAttendees"));
            return;
        }

        if (
            status === "ACCEPTED" &&
            attendees.some(
                (attendee) =>
                    !attendee.firstName.trim() ||
                    !attendee.lastName.trim()
            )
        ) {
            setError(t("requiredAttendeeName"));
            return;
        }

        setSubmitting(true);
        setError("");

        try {

            let payload: SubmitRSVPInput;

            if (status === "ACCEPTED") {

                const validAttendees: RSVPAttendeeInput[] =
                    attendees.map((attendee) => ({
                        firstName: attendee.firstName.trim(),
                        lastName: attendee.lastName.trim(),
                        dietaryRequirements:
                            attendee.dietaryRequirements.trim() || undefined,
                        isChild: attendee.isChild
                    }));

                payload = {
                    status: "ACCEPTED",
                    attendees: validAttendees,
                    message: message.trim() || undefined
                };

            } else {

                payload = {
                    status: "DECLINED",
                    message: message.trim() || undefined
                };

            }

            await submitPublicRSVP(token, payload);

            setSuccess(true);

            await loadInvitation();

        } catch (error) {

            if (axios.isAxiosError(error)) {

                if (error.response?.status === 409) {
                    setError(t("capacityError"));
                } else if (error.response?.status === 404) {
                    setError(t("notFound"));
                } else if (error.response?.status === 400) {
                    setError(t("validationError"));
                } else if (!error.response) {
                    setError(t("connectionError"));
                } else {
                    setError(t("submitError"));
                }

            } else {
                setError(t("submitError"));
            }

        } finally {

            setSubmitting(false);

        }
    }


    // =============================================
    // FORMATO DE FECHA
    // =============================================

    const dateLocale =
        i18n.resolvedLanguage === "nl"
            ? "nl-NL"
            : "es-ES";


    // =============================================
    // CARGANDO
    // =============================================

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-[#f7f5ef]">

                <p className="text-stone-500">
                    {t("loading")}
                </p>

            </main>
        );
    }


    // =============================================
    // ERROR O INVITACIÓN NO ENCONTRADA
    // =============================================

    if (!invitation) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-[#f7f5ef] px-5">

                <div className="max-w-md text-center">

                    <div className="text-5xl mb-5">
                        ✉
                    </div>

                    <h1 className="font-serif text-3xl text-stone-800">
                        {t("notFoundTitle")}
                    </h1>

                    <p className="mt-4 text-stone-500">
                        {error || t("notFound")}
                    </p>

                </div>

            </main>
        );
    }

    // =============================================
    // SOBRE DE INVITACIÓN
    // =============================================

    if (!envelopeOpened) {
        return (
            <WeddingEnvelope
                coupleNames={invitation.wedding.coupleNames}
                onOpen={() => setEnvelopeOpened(true)}
            />
        );
    }

    // =============================================
    // PÁGINA PRINCIPAL
    // =============================================

    return (

        <main className="min-h-screen bg-[#f7f5ef] px-5 py-8">

            <div className="mx-auto max-w-2xl">

                {/* Selector idioma */}
                <div className="mb-8 flex justify-end">
                    <LanguageSwitcher />
                </div>


                {/* CABECERA */}
                <section className="rounded-t-[2rem] bg-[#718675] px-8 py-16 text-center text-white">

                    <p className="text-xs uppercase tracking-[0.3em] opacity-80">
                        {t("weddingSubtitle")}
                    </p>

                    <h1 className="mt-5 text-4xl font-serif sm:text-6xl">
                        {invitation.wedding.coupleNames}
                    </h1>

                    <div className="mx-auto my-7 h-px w-20 bg-white/50" />

                    <p className="font-serif text-2xl">
                        {t("weAreGettingMarried")}
                    </p>

                </section>


                {/* CUERPO */}
                <section className="rounded-b-[2rem] bg-white px-7 py-12 shadow-xl shadow-stone-200/50 sm:px-12">


                    {/* INVITACIÓN PERSONALIZADA */}
                    <div className="text-center">

                        <p className="text-sm uppercase tracking-widest text-[#718675]">
                            {t("invitationFor")}
                        </p>

                        <h2 className="mt-4 text-3xl font-serif text-stone-800">
                            {invitation.displayName}
                        </h2>

                        <p className="mt-4 text-stone-500">
                            {t("invitationMessage")}
                        </p>

                    </div>


                    {/* FECHA */}
                    {invitation.wedding.weddingDate && (

                        <div className="mt-12 text-center">

                            <p className="text-sm uppercase tracking-widest text-[#718675]">
                                {t("date")}
                            </p>

                            <p className="mt-3 text-2xl font-serif text-stone-800">
                                {new Date(
                                    invitation.wedding.weddingDate
                                ).toLocaleDateString(dateLocale, {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric"
                                })}
                            </p>

                        </div>

                    )}


                    {/* UBICACIÓN */}
                    {(invitation.wedding.venueName ||
                        invitation.wedding.venueAddress) && (

                        <div className="mt-10 text-center">

                            <p className="text-sm uppercase tracking-widest text-[#718675]">
                                {t("location")}
                            </p>

                            {invitation.wedding.venueName && (
                                <p className="mt-3 font-medium text-stone-800">
                                    {invitation.wedding.venueName}
                                </p>
                            )}

                            {invitation.wedding.venueAddress && (
                                <p className="mt-1 text-stone-500">
                                    {invitation.wedding.venueAddress}
                                </p>
                            )}

                        </div>

                    )}


                    {/* SEPARADOR */}
                    <div className="my-12 flex items-center gap-4">

                        <div className="h-px flex-1 bg-stone-200" />

                        <span className="text-[#718675]">
                            ✦
                        </span>

                        <div className="h-px flex-1 bg-stone-200" />

                    </div>


                    {/* RSVP */}
                    <div>

                        <div className="text-center">

                            <h2 className="text-3xl font-serif text-stone-800">
                                {t("rsvpTitle")}
                            </h2>

                            <p className="mt-3 text-stone-500">
                                {t("rsvpDescription")}
                            </p>

                            <p className="mt-2 text-sm text-stone-400">
                                {t("maximumAttendees", {
                                    count: invitation.maxAttendees
                                })}
                            </p>

                        </div>


                        {success && (

                            <div
                                role="status"
                                className="mt-8 rounded-xl border border-emerald-100 bg-emerald-50 p-5 text-center"
                            >

                                <p className="text-xl font-serif text-emerald-800">
                                    {t("successTitle")}
                                </p>

                                <p className="mt-2 text-sm text-emerald-700">
                                    {t("successDescription")}
                                </p>

                            </div>

                        )}


                        {/* FORMULARIO */}
                        <form
                            onSubmit={handleSubmit}
                            className="mt-8 space-y-8"
                        >

                            {/* ACEPTAR / RECHAZAR */}
                            <div className="grid gap-4 sm:grid-cols-2">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setStatus("ACCEPTED");
                                        setSuccess(false);
                                    }}
                                    className={`rounded-xl border p-5 text-center transition ${
                                        status === "ACCEPTED"
                                            ? "border-[#718675] bg-[#edf2ed] text-[#526c57]"
                                            : "border-stone-200 text-stone-600 hover:bg-stone-50"
                                    }`}
                                >

                                    <span className="block text-2xl mb-2">
                                        ♥
                                    </span>

                                    <span className="font-medium">
                                        {t("accept")}
                                    </span>

                                </button>


                                <button
                                    type="button"
                                    onClick={() => {
                                        setStatus("DECLINED");
                                        setSuccess(false);
                                    }}
                                    className={`rounded-xl border p-5 text-center transition ${
                                        status === "DECLINED"
                                            ? "border-[#718675] bg-[#edf2ed] text-[#526c57]"
                                            : "border-stone-200 text-stone-600 hover:bg-stone-50"
                                    }`}
                                >

                                    <span className="block text-2xl mb-2">
                                        ♡
                                    </span>

                                    <span className="font-medium">
                                        {t("decline")}
                                    </span>

                                </button>

                            </div>


                            {/* ASISTENTES */}
                            {status === "ACCEPTED" && (

                                <div className="space-y-6">

                                    <div>

                                        <h3 className="text-xl font-serif text-stone-800">
                                            {t("attendeesTitle")}
                                        </h3>

                                        <p className="mt-2 text-sm text-stone-500">
                                            {t("attendeesDescription")}
                                        </p>

                                    </div>


                                    {attendees.map((attendee, index) => (

                                        <div
                                            key={index}
                                            className="rounded-xl border border-stone-200 bg-stone-50 p-5 space-y-4"
                                        >

                                            <div className="flex items-center justify-between">

                                                <h4 className="font-medium text-stone-700">
                                                    {t("attendeeNumber", {
                                                        number: index + 1
                                                    })}
                                                </h4>

                                                {attendees.length > 1 && (

                                                    <button
                                                        type="button"
                                                        onClick={() => removeAttendee(index)}
                                                        className="text-xs text-rose-600 hover:text-rose-800"
                                                    >
                                                        {t("removeAttendee")}
                                                    </button>

                                                )}

                                            </div>


                                            {/* NOMBRE */}
                                            <div>

                                                <label className="mb-2 block text-sm text-stone-600">
                                                    {t("firstName")}
                                                </label>

                                                <input
                                                    type="text"
                                                    value={attendee.firstName}
                                                    onChange={(event) =>
                                                        updateAttendee(
                                                            index,
                                                            "firstName",
                                                            event.target.value
                                                        )
                                                    }
                                                    maxLength={80}
                                                    required
                                                    className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3 outline-none focus:border-[#718675]"
                                                />

                                            </div>


                                            {/* APELLIDOS */}
                                            <div>

                                                <label className="mb-2 block text-sm text-stone-600">
                                                    {t("lastName")}
                                                </label>

                                                <input
                                                    type="text"
                                                    value={attendee.lastName}
                                                    onChange={(event) =>
                                                        updateAttendee(
                                                            index,
                                                            "lastName",
                                                            event.target.value
                                                        )
                                                    }
                                                    maxLength={120}
                                                    required
                                                    className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3 outline-none focus:border-[#718675]"
                                                />

                                            </div>


                                            {/* ALERGIAS */}
                                            <div>

                                                <label className="mb-2 block text-sm text-stone-600">
                                                    {t("dietaryRequirements")}
                                                </label>

                                                <textarea
                                                    value={attendee.dietaryRequirements}
                                                    onChange={(event) =>
                                                        updateAttendee(
                                                            index,
                                                            "dietaryRequirements",
                                                            event.target.value
                                                        )
                                                    }
                                                    maxLength={500}
                                                    rows={2}
                                                    placeholder={t("dietaryPlaceholder")}
                                                    className="w-full resize-none rounded-lg border border-stone-200 bg-white px-4 py-3 outline-none focus:border-[#718675]"
                                                />

                                            </div>


                                            {/* MENOR */}
                                            <label className="flex items-center gap-3 text-sm text-stone-600">

                                                <input
                                                    type="checkbox"
                                                    checked={attendee.isChild}
                                                    onChange={(event) =>
                                                        updateAttendee(
                                                            index,
                                                            "isChild",
                                                            event.target.checked
                                                        )
                                                    }
                                                    className="h-4 w-4 accent-[#718675]"
                                                />

                                                {t("isChild")}

                                            </label>

                                        </div>

                                    ))}


                                    {/* AÑADIR PERSONA */}
                                    {attendees.length < invitation.maxAttendees && (

                                        <button
                                            type="button"
                                            onClick={addAttendee}
                                            className="w-full rounded-xl border border-dashed border-[#718675] py-3 text-sm font-medium text-[#718675] hover:bg-[#edf2ed]"
                                        >
                                            + {t("addAttendee")}
                                        </button>

                                    )}

                                    <p className="text-xs leading-relaxed text-stone-400">
                                        {t("dietaryPrivacyNotice")}
                                    </p>

                                </div>

                            )}


                            {/* OBSERVACIONES */}
                            {status && (

                                <div>

                                    <label className="mb-2 block text-sm font-medium text-stone-700">
                                        {t("message")}
                                    </label>

                                    <textarea
                                        value={message}
                                        onChange={(event) =>
                                            setMessage(event.target.value)
                                        }
                                        maxLength={1000}
                                        rows={3}
                                        placeholder={t("messagePlaceholder")}
                                        className="w-full resize-none rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-[#718675]"
                                    />

                                </div>

                            )}


                            {/* ERRORES */}
                            {error && (

                                <div
                                    role="alert"
                                    className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
                                >
                                    {error}
                                </div>

                            )}


                            {/* ENVIAR */}
                            <button
                                type="submit"
                                disabled={submitting || !status}
                                className="w-full rounded-xl bg-[#718675] px-5 py-4 font-medium text-white transition hover:bg-[#596f5e] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {submitting
                                    ? t("submitting")
                                    : t("submit")}
                            </button>

                        </form>

                    </div>

                </section>


                {/* PIE */}
                <footer className="py-8 text-center text-xs text-stone-400">

                    {t("footer")}

                </footer>

            </div>

        </main>
    );
}