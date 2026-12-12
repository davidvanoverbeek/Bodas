import { useTranslation } from "react-i18next";

export default function LanguageSwitcher() {
    const { i18n } = useTranslation();

    const currentLanguage =
        i18n.resolvedLanguage ?? i18n.language;

    return (
        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1">

            <button
                type="button"
                onClick={() => void i18n.changeLanguage("es")}
                aria-pressed={currentLanguage === "es"}
                aria-label="Cambiar idioma a español"
                className={`rounded-md px-3 py-1.5 text-sm font-medium tracking-wide transition-all duration-200 ${
                    currentLanguage === "es"
                        ? "bg-[var(--color-primary)] text-[var(--color-surface)] shadow-sm"
                        : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-secondary)] hover:text-[var(--color-primary)]"
                }`}
            >
                ES
            </button>

            <button
                type="button"
                onClick={() => void i18n.changeLanguage("nl")}
                aria-pressed={currentLanguage === "nl"}
                aria-label="Cambiar idioma a neerlandés"
                className={`rounded-md px-3 py-1.5 text-sm font-medium tracking-wide transition-all duration-200 ${
                    currentLanguage === "nl"
                        ? "bg-[var(--color-primary)] text-[var(--color-surface)] shadow-sm"
                        : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-secondary)] hover:text-[var(--color-primary)]"
                }`}
            >
                NL
            </button>

        </div>
    );
}