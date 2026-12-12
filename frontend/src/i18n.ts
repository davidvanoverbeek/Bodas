import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";


import esCommon from "./locales/es/common.json";
import esAuth from "./locales/es/auth.json";
import esAdmin from "./locales/es/admin.json";
import esInvitations from "./locales/es/invitations.json";
import esPublic from "./locales/es/public.json";


import nlCommon from "./locales/nl/common.json";
import nlAuth from "./locales/nl/auth.json";
import nlAdmin from "./locales/nl/admin.json";
import nlInvitations from "./locales/nl/invitations.json";
import nlPublic from "./locales/nl/public.json";

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            es: {
                common: esCommon,
                auth: esAuth,
                admin: esAdmin,
                invitations: esInvitations,
                public: esPublic
            },
            nl: {
                common: nlCommon,
                auth: nlAuth,
                admin: nlAdmin,
                invitations: nlInvitations,
                public: nlPublic
            }
        },

        supportedLngs: ["es", "nl"],

        fallbackLng: "es",

        defaultNS: "common",

        ns: [
            "common",
            "auth",
            "admin",
            "invitations",
            "public"
        ],

        load: "languageOnly",

        detection: {
            order: [
                "querystring",
                "localStorage",
                "navigator",
                "htmlTag"
            ],

            lookupQuerystring: "lng",

            lookupLocalStorage: "boda-language",

            caches: ["localStorage"],

            excludeCacheFor: ["cimode"]
        },

        interpolation: {
            escapeValue: false
        },

        returnNull: false
    });

i18n.on("languageChanged", (language) => {
    document.documentElement.lang = language;
});

export default i18n;