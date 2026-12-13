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
        <div
            className="my-8 flex items-center justify-center"
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 360 100"
                className="w-full max-w-[340px]"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <g
                    stroke="#92719a"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                >
                    <path d="M12 52 C55 48 78 30 116 49" />
                    <path d="M348 52 C305 48 282 30 244 49" />

                    <path d="M48 48 C39 35 29 32 19 29" />
                    <path d="M65 43 C58 29 49 23 39 19" />
                    <path d="M82 39 C78 26 70 17 61 12" />
                    <path d="M98 42 C96 30 91 23 83 17" />

                    <path d="M312 48 C321 35 331 32 341 29" />
                    <path d="M295 43 C302 29 311 23 321 19" />
                    <path d="M278 39 C282 26 290 17 299 12" />
                    <path d="M262 42 C264 30 269 23 277 17" />

                    <path d="M25 29 l-7 -8 M39 19 l-2 -10 M61 12 l-1 -9" />
                    <path d="M335 29 l7 -8 M321 19 l2 -10 M299 12 l1 -9" />
                </g>

                <g fill="#b29ab5">
                    <ellipse cx="22" cy="27" rx="4" ry="8" transform="rotate(-45 22 27)" />
                    <ellipse cx="39" cy="19" rx="4" ry="8" transform="rotate(-35 39 19)" />
                    <ellipse cx="61" cy="12" rx="4" ry="8" transform="rotate(-25 61 12)" />
                    <ellipse cx="83" cy="17" rx="4" ry="8" transform="rotate(-25 83 17)" />

                    <ellipse cx="338" cy="27" rx="4" ry="8" transform="rotate(45 338 27)" />
                    <ellipse cx="321" cy="19" rx="4" ry="8" transform="rotate(35 321 19)" />
                    <ellipse cx="299" cy="12" rx="4" ry="8" transform="rotate(25 299 12)" />
                    <ellipse cx="277" cy="17" rx="4" ry="8" transform="rotate(25 277 17)" />
                </g>

                <g stroke="#b28b66" strokeWidth="3" fill="none">
                    <ellipse cx="164" cy="53" rx="25" ry="32" transform="rotate(-25 164 53)" />
                    <ellipse cx="192" cy="53" rx="25" ry="32" transform="rotate(25 192 53)" />
                </g>

                <g stroke="#d4b68f" strokeWidth="1.5" fill="none">
                    <path d="M144 32 Q164 16 180 38" />
                    <path d="M176 34 Q195 15 212 36" />
                </g>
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
                            {wedding.coupleNames}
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