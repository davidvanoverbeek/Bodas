import { useTranslation } from "react-i18next";

export default function LanguageSwitcher() {
    const { i18n } = useTranslation();

    const currentLanguage =
        i18n.resolvedLanguage ?? i18n.language;

    return (
        <div className="flex items-center gap-2">

            <button
                type="button"
                onClick={() => void i18n.changeLanguage("es")}
                aria-pressed={currentLanguage === "es"}
                className={`rounded-lg px-3 py-2 text-sm transition ${
                    currentLanguage === "es"
                        ? "bg-[#718675] text-white"
                        : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
            >
                ES
            </button>

            <button
                type="button"
                onClick={() => void i18n.changeLanguage("nl")}
                aria-pressed={currentLanguage === "nl"}
                className={`rounded-lg px-3 py-2 text-sm transition ${
                    currentLanguage === "nl"
                        ? "bg-[#718675] text-white"
                        : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
            >
                NL
            </button>

        </div>
    );
}