import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";

import { prisma } from "./config/database.js";

import authRoutes from "./routes/auth.routes.js";
import invitationRoutes from "./routes/invitation.routes.js";
import publicInvitationRoutes from "./routes/public-invitation.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import exportRoutes from "./routes/export.routes.js";
import weddingRoutes from "./routes/wedding.routes.js";

import {
    notFoundHandler,
    errorHandler
} from "./middlewares/error.middleware.js";

const configuredOrigins =
    process.env.FRONTEND_URLS ??
    process.env.FRONTEND_URL ??
    "http://localhost:5173";

const allowedOrigins = new Set(
    configuredOrigins
        .split(",")
        .map((origin) => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean)
);

if (allowedOrigins.size === 0) {
    throw new Error("No hay orígenes CORS configurados.");
}

const trustProxyHops = Number(
    process.env.TRUST_PROXY_HOPS ?? 0
);

if (
    !Number.isInteger(trustProxyHops) ||
    trustProxyHops < 0 ||
    trustProxyHops > 5
) {
    throw new Error("TRUST_PROXY_HOPS no es válido.");
}

const app = express();

app.set("trust proxy", trustProxyHops);
app.disable("x-powered-by");

app.use(
    helmet({
        referrerPolicy: {
            policy: "no-referrer"
        }
    })
);

app.use(
    cors({
        origin: (origin, callback) => {
            const normalizedOrigin = origin?.replace(/\/+$/, "");

            if (!normalizedOrigin || allowedOrigins.has(normalizedOrigin)) {
                callback(null, true);
                return;
            }

            callback(null, false);
        },

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE"
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization"
        ],

        credentials: false,
        maxAge: 86400
    })
);

app.use(
    express.json({
        limit: "100kb"
    })
);

app.get("/api/health", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "Wedding API funcionando correctamente",
        timestamp: new Date().toISOString()
    });
});

app.get("/api/health/db", async (_req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.status(200).json({
            success: true,
            message: "Conexión con PostgreSQL correcta"
        });
    } catch {
        console.error(
            "[DATABASE_HEALTH_CHECK] Error de conexión"
        );

        res.status(503).json({
            success: false,
            message: "No se pudo conectar con la base de datos"
        });
    }
});

app.use("/api/auth", authRoutes);
app.use("/api/invitations", invitationRoutes);
app.use("/api/public/invitations", publicInvitationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/wedding", weddingRoutes);
app.use("/api/exports", exportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;