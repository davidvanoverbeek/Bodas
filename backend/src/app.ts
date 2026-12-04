import express from "express";
import cors from "cors";
import helmet from "helmet";
import { prisma } from "./config/database.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.FRONTESND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true
}));

app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", authRoutes);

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
    } catch (error) {
        console.error("Error conectando con PostgreSQL:", error);

        res.status(503).json({
            success: false,
            message: "No se pudo conectar con la base de datos"
        });
    }
});

export default app;