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

function formatDate(
    value: string | null,
    locale: string
): string | null {
    if (!value) return null;

    const date = new Date(`${value.slice(0, 10)}T12:00:00`);

    if (Number.isNaN(date.getTime())) return null;

    return new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(date);
}

function DecorativeDivider({ symbol = "◆" }: { symbol?: string }) {
    return (
        <div className="my-8 flex items-center justify-center gap-4">
            <span className="h-px w-20 bg-[#a88ba9]" />
            <span className="text-sm text-[#68416f]">{symbol}</span>
            <span className="h-px w-20 bg-[#a88ba9]" />
        </div>
    );
}

function EventSection({
    title,
    date,
    time,
    venue,
    address,
    locale
}: {
    title: string;
    date: string | null;
    time: string | null;
    venue: string | null;
    address: string | null;
    locale: string;
}) {
    const formattedDate = formatDate(date, locale);

    if (!formattedDate && !time && !venue && !address) {
        return null;
    }

    return (
        <section className="py-5 text-center">
            <div className="mb-5 flex items-center justify-center gap-4">
                <span className="h-px w-12 bg-[#a88ba9]" />
                <h3 className="text-sm font-medium uppercase tracking-[0.3em] text-[#56335e]">
                    {title}
                </h3>
                <span className="h-px w-12 bg-[#a88ba9]" />
            </div>

            {formattedDate && (
                <p className="font-serif text-xl uppercase tracking-[0.12em] text-[#56335e] sm:text-2xl">
                    {formattedDate}
                </p>
            )}

            {venue && (
                <p className="mt-4 font-serif text-lg uppercase tracking-[0.12em] text-[#56335e]">
                    {venue}
                </p>
            )}

            {address && (
                <p className="mt-2 text-sm tracking-wide text-[#766778]">
                    {address}
                </p>
            )}

            {time && (
                <p className="mt-3 font-serif text-2xl text-[#56335e]">
                    {time} h
                </p>
            )}
        </section>
    );
}

function WeddingOrnament() {
    return (
        <div className="wedding-ornament">
            <svg
                viewBox="0 0 520 190"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="Alianzas rodeadas de ramas florales"
            >
                <defs>
                    <g id="ornament-leaf">
                        <path
                            d="M0 0 C-13 -13 -12 -27 0 -35 C12 -25 13 -12 0 0Z"
                            fill="#BFA8C2"
                            stroke="#806B91"
                            strokeWidth="1"
                        />
                        <path
                            d="M0 0 L0 -29"
                            fill="none"
                            stroke="#806B91"
                            strokeWidth="0.8"
                        />
                    </g>

                    <g id="ornament-flower">
                        <circle cx="0" cy="-7" r="4" fill="#BFA8C2" />
                        <circle cx="7" cy="0" r="4" fill="#BFA8C2" />
                        <circle cx="0" cy="7" r="4" fill="#BFA8C2" />
                        <circle cx="-7" cy="0" r="4" fill="#BFA8C2" />
                        <circle cx="0" cy="0" r="3" fill="#B9A17B" />
                    </g>
                </defs>

                {/* Rama izquierda */}
                <g
                    fill="none"
                    stroke="#806B91"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                >
                    <path d="M35 119 C78 94 119 89 158 104 C177 111 190 120 207 126" />
                    <path d="M64 106 C74 87 76 72 69 57" />
                    <path d="M94 96 C105 77 106 61 98 46" />
                    <path d="M126 94 C137 78 139 65 134 53" />
                    <path d="M157 104 C167 89 170 77 166 66" />
                </g>

                <use href="#ornament-leaf" transform="translate(69 66) rotate(-35)" />
                <use href="#ornament-leaf" transform="translate(98 55) rotate(-35)" />
                <use href="#ornament-leaf" transform="translate(134 61) rotate(-25)" />
                <use href="#ornament-leaf" transform="translate(166 74) rotate(-25)" />
                <use href="#ornament-leaf" transform="translate(83 98) rotate(55) scale(.8)" />
                <use href="#ornament-leaf" transform="translate(119 94) rotate(55) scale(.8)" />
                <use href="#ornament-leaf" transform="translate(151 105) rotate(60) scale(.75)" />

                <use href="#ornament-flower" transform="translate(53 82) scale(.8)" />
                <use href="#ornament-flower" transform="translate(144 73) scale(.65)" />

                {/* Rama derecha, reflejada */}
                <g transform="translate(520 0) scale(-1 1)">
                    <g
                        fill="none"
                        stroke="#806B91"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                    >
                        <path d="M35 119 C78 94 119 89 158 104 C177 111 190 120 207 126" />
                        <path d="M64 106 C74 87 76 72 69 57" />
                        <path d="M94 96 C105 77 106 61 98 46" />
                        <path d="M126 94 C137 78 139 65 134 53" />
                        <path d="M157 104 C167 89 170 77 166 66" />
                    </g>

                    <use href="#ornament-leaf" transform="translate(69 66) rotate(-35)" />
                    <use href="#ornament-leaf" transform="translate(98 55) rotate(-35)" />
                    <use href="#ornament-leaf" transform="translate(134 61) rotate(-25)" />
                    <use href="#ornament-leaf" transform="translate(166 74) rotate(-25)" />
                    <use href="#ornament-leaf" transform="translate(83 98) rotate(55) scale(.8)" />
                    <use href="#ornament-leaf" transform="translate(119 94) rotate(55) scale(.8)" />
                    <use href="#ornament-leaf" transform="translate(151 105) rotate(60) scale(.75)" />

                    <use href="#ornament-flower" transform="translate(53 82) scale(.8)" />
                    <use href="#ornament-flower" transform="translate(144 73) scale(.65)" />
                </g>

                {/* Alianzas centrales */}
                <g
                    fill="none"
                    stroke="#B9A17B"
                    strokeWidth="3"
                >
                    <circle cx="246" cy="101" r="32" />
                    <circle cx="274" cy="101" r="32" />
                </g>

                {/* Pequeño detalle central */}
                <path
                    d="M260 64 L260 54 M255 59 L265 59"
                    stroke="#B9A17B"
                    strokeWidth="1"
                    strokeLinecap="round"
                />
            </svg>
        </div>
    );
}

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

            if (i18n.resolvedLanguage !== data.language) {
                await i18n.changeLanguage(data.language);
            }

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
    }, [token, i18n]);

    useEffect(() => {
        void loadInvitation();
    }, [loadInvitation]);

    function updateAttendee(
        index: number,
        field: keyof AttendeeForm,
        value: string | boolean
    ) {
        setAttendees((current) =>
            current.map((attendee, currentIndex) =>
                currentIndex === index
                    ? { ...attendee, [field]: value }
                    : attendee
            )
        );
    }

    function addAttendee() {
        if (!invitation) return;

        if (attendees.length >= invitation.maxAttendees) return;

        setAttendees((current) => [
            ...current,
            createEmptyAttendee()
        ]);
    }

    function removeAttendee(index: number) {
        if (attendees.length <= 1) return;

        setAttendees((current) =>
            current.filter((_, currentIndex) => currentIndex !== index)
        );
    }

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

    const dateLocale =
        i18n.resolvedLanguage === "nl" ? "nl-NL" : "es-ES";

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#f7f2ed]">
                <p className="font-serif text-lg text-[#68416f]">
                    {t("loading")}
                </p>
            </main>
        );
    }

    if (!invitation) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#f7f2ed] px-5">
                <div className="max-w-md text-center">
                    <div className="mb-5 text-5xl">✉</div>

                    <h1 className="font-serif text-3xl text-[#56335e]">
                        {t("notFoundTitle")}
                    </h1>

                    <p className="mt-4 text-[#766778]">
                        {error || t("notFound")}
                    </p>
                </div>
            </main>
        );
    }

    if (!envelopeOpened) {
        return (
            <WeddingEnvelope
                coupleNames={invitation.wedding.coupleNames}
                onOpen={() => setEnvelopeOpened(true)}
            />
        );
    }

    const wedding = invitation.wedding;

    return (
        <main className="min-h-screen bg-[#f3ede9] px-3 py-6 sm:px-6 sm:py-10">

            {/* INVITACIÓN IMPRESA */}
            <article className="invitation-paper mx-auto max-w-[680px]">

                <div className="invitation-inner-border">

                    {/* CABECERA */}
                    <header className="pt-12 text-center sm:pt-16">

                        <p className="text-sm uppercase tracking-[0.45em] text-[#56335e] sm:text-base">
                            {t("weddingSubtitle")}
                        </p>

                        <DecorativeDivider />

                        <h1 className="invitation-couple-names">
                            {wedding.coupleNames.split("&").map((name, index) => (
                                <span key={index} className="couple-name">
                                    {index > 0 && (
                                        <span className="couple-ampersand">&</span>
                                    )}
                                    {name.trim()}
                                </span>
                            ))}
                        </h1>

                        <p className="mt-10 font-serif text-base leading-relaxed tracking-[0.08em] text-[#56335e] sm:text-lg">
                            {t("weAreGettingMarried")}
                        </p>

                        {/* DESTINATARIO */}
                        <div className="mx-auto mt-10 max-w-md px-4">

                            <p className="text-xs uppercase tracking-[0.3em] text-[#8c7290]">
                                {t("invitationFor")}
                            </p>

                            <h2 className="mt-3 font-serif text-2xl text-[#56335e] sm:text-3xl">
                                {invitation.displayName}
                            </h2>

                        </div>

                        {/* MENSAJE PERSONALIZADO */}
                        <p className="mx-auto mt-6 max-w-md px-5 font-serif text-base leading-relaxed text-[#68566b] sm:text-lg">
                            {wedding.invitationMessage || t("invitationMessage")}
                        </p>

                    </header>

                    {/* ORNAMENTO */}
                    <WeddingOrnament />

                    {/* CEREMONIA */}
                    <EventSection
                        title={t("ceremonyTitle")}
                        date={wedding.ceremonyDate}
                        time={wedding.ceremonyTime}
                        venue={wedding.ceremonyVenueName}
                        address={wedding.ceremonyVenueAddress}
                        locale={dateLocale}
                    />

                    <DecorativeDivider />

                    {/* CELEBRACIÓN */}
                    <EventSection
                        title={t("celebrationTitle")}
                        date={wedding.receptionDate}
                        time={wedding.receptionTime}
                        venue={wedding.receptionVenueName}
                        address={wedding.receptionVenueAddress}
                        locale={dateLocale}
                    />

                    <DecorativeDivider symbol="♥" />

                    {/* FECHA LÍMITE */}
                    {wedding.rsvpDeadline && (
                        <div className="mx-auto mb-10 max-w-md rounded-xl border border-[#a88ba9] px-4 py-4 text-center">

                            <p className="text-xs uppercase tracking-[0.2em] text-[#56335e] sm:text-sm">
                                ✉ &nbsp;
                                {t("rsvpDeadlineLabel")}
                            </p>

                            <p className="mt-2 font-serif text-lg text-[#56335e]">
                                {formatDate(wedding.rsvpDeadline, dateLocale)}
                            </p>

                        </div>
                    )}

                </div>
            </article>

            {/* FORMULARIO RSVP */}
            <section className="invitation-rsvp mx-auto mt-8 max-w-[680px]">

                <div className="invitation-rsvp-inner">

                    <div className="text-center">

                        <p className="text-xs uppercase tracking-[0.3em] text-[#8c7290]">
                            {t("rsvpTitle")}
                        </p>

                        <h2 className="mt-3 font-serif text-3xl text-[#56335e]">
                            {t("rsvpDescription")}
                        </h2>

                        <p className="mt-3 text-sm text-[#8c7d8d]">
                            {t("maximumAttendees", {
                                count: invitation.maxAttendees
                            })}
                        </p>

                    </div>

                    {success && (
                        <div
                            role="status"
                            className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center"
                        >
                            <p className="font-serif text-xl text-emerald-800">
                                {t("successTitle")}
                            </p>

                            <p className="mt-2 text-sm text-emerald-700">
                                {t("successDescription")}
                            </p>
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="mt-8 space-y-7"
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
                                        ? "border-[#80618a] bg-[#f1eaf2] text-[#56335e]"
                                        : "border-[#dfd2df] text-[#766778] hover:bg-[#f8f3f7]"
                                }`}
                            >
                                <span className="mb-2 block text-2xl">♥</span>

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
                                        ? "border-[#80618a] bg-[#f1eaf2] text-[#56335e]"
                                        : "border-[#dfd2df] text-[#766778] hover:bg-[#f8f3f7]"
                                }`}
                            >
                                <span className="mb-2 block text-2xl">♡</span>

                                <span className="font-medium">
                                    {t("decline")}
                                </span>
                            </button>

                        </div>

                        {/* ASISTENTES */}
                        {status === "ACCEPTED" && (
                            <div className="space-y-6">

                                <div>
                                    <h3 className="font-serif text-xl text-[#56335e]">
                                        {t("attendeesTitle")}
                                    </h3>

                                    <p className="mt-2 text-sm text-[#8c7d8d]">
                                        {t("attendeesDescription")}
                                    </p>
                                </div>

                                {attendees.map((attendee, index) => (
                                    <div
                                        key={index}
                                        className="space-y-4 rounded-xl border border-[#e5dce5] bg-[#fcfaf9] p-5"
                                    >

                                        <div className="flex items-center justify-between">
                                            <h4 className="font-medium text-[#56335e]">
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

                                        <div>
                                            <label className="mb-2 block text-sm text-[#766778]">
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
                                                className="w-full rounded-lg border border-[#dfd2df] bg-white px-4 py-3 outline-none focus:border-[#80618a]"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm text-[#766778]">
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
                                                className="w-full rounded-lg border border-[#dfd2df] bg-white px-4 py-3 outline-none focus:border-[#80618a]"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm text-[#766778]">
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
                                                className="w-full resize-none rounded-lg border border-[#dfd2df] bg-white px-4 py-3 outline-none focus:border-[#80618a]"
                                            />
                                        </div>

                                        <label className="flex items-center gap-3 text-sm text-[#766778]">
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
                                                className="h-4 w-4 accent-[#80618a]"
                                            />

                                            {t("isChild")}
                                        </label>

                                    </div>
                                ))}

                                {attendees.length < invitation.maxAttendees && (
                                    <button
                                        type="button"
                                        onClick={addAttendee}
                                        className="w-full rounded-xl border border-dashed border-[#a88ba9] py-3 text-sm font-medium text-[#68416f] hover:bg-[#f8f3f7]"
                                    >
                                        + {t("addAttendee")}
                                    </button>
                                )}

                                <p className="text-xs leading-relaxed text-[#9b8e9b]">
                                    {t("dietaryPrivacyNotice")}
                                </p>

                            </div>
                        )}

                        {/* OBSERVACIONES */}
                        {status && (
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#766778]">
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
                                    className="w-full resize-none rounded-xl border border-[#dfd2df] bg-white px-4 py-3 outline-none focus:border-[#80618a]"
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
                            className="w-full rounded-xl bg-[#68416f] px-5 py-4 font-medium tracking-wide text-white transition hover:bg-[#56335e] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting
                                ? t("submitting")
                                : t("submit")}
                        </button>

                    </form>

                </div>
            </section>

            <footer className="py-8 text-center text-xs tracking-widest text-[#9b8e9b]">
                {t("footer")}
            </footer>

        </main>
    );
}