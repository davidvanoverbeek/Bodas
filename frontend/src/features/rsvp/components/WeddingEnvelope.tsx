import { useState } from "react";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../../../components/common/LanguageSwitcher";

interface WeddingEnvelopeProps {
    coupleNames: string;
    onOpen: () => void;
}

export default function WeddingEnvelope({
    coupleNames,
    onOpen
}: WeddingEnvelopeProps) {

    const [opening, setOpening] = useState(false);

    const { i18n } = useTranslation();

    const isDutch = i18n.resolvedLanguage === "nl";

    function handleOpen() {
        if (opening) return;

        setOpening(true);

        window.setTimeout(() => {
            onOpen();
        }, 1800);
    }

    return (
        <main className="envelope-screen">

            <div className="absolute right-5 top-5">
                <LanguageSwitcher />
            </div>

            <div className="envelope-content">

                <p className="envelope-eyebrow">
                    {isDutch
                        ? "EEN BIJZONDERE UITNODIGING"
                        : "UNA INVITACIÓN ESPECIAL"}
                </p>

                <h1 className="envelope-title">
                    {isDutch
                        ? "Met liefde voor jou"
                        : "Para ti, con cariño"}
                </h1>

                <div
                    className={`envelope ${
                        opening ? "is-opening" : ""
                    }`}
                >

                    <div className="envelope-back" />

                    <div className="envelope-letter">
                        <span className="letter-initials">
                            {coupleNames}
                        </span>
                    </div>

                    <div className="envelope-left" />

                    <div className="envelope-right" />

                    <div className="envelope-bottom" />

                    <div className="envelope-flap" />

                    <button
                        type="button"
                        className="wax-seal"
                        onClick={handleOpen}
                        disabled={opening}
                        aria-label={
                            isDutch
                                ? "Uitnodiging openen"
                                : "Abrir invitación"
                        }
                    >
                        <span>♥</span>
                    </button>

                </div>

                <p className="envelope-instruction">
                    {opening
                        ? (
                            isDutch
                                ? "Je uitnodiging wordt geopend..."
                                : "Abriendo tu invitación..."
                        )
                        : (
                            isDutch
                                ? "Druk op het zegel om de uitnodiging te openen"
                                : "Pulsa el sello para abrir tu invitación"
                        )}
                </p>

                <p className="envelope-couple">
                    {coupleNames}
                </p>

            </div>

        </main>
    );
}