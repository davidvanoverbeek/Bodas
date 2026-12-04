import "dotenv/config";

import bcrypt from "bcrypt";
import { prisma } from "../src/config/database.js";

async function main() {
    const slug = process.env.BOOTSTRAP_WEDDING_SLUG?.trim();
    const coupleNames = process.env.BOOTSTRAP_COUPLE_NAMES?.trim();
    const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

    if (!slug || !coupleNames || !email || !password) {
        throw new Error("Falten datos para crear el administrador.");
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new Error(
            "El slug debe contener únicamente letras minúsculas, números y guiones."
        );
    }

    if (slug.length > 80) {
        throw new Error("el slug no puede superar los 80 carácteres.");
    }

    if (!email.includes("@")) {
        throw new Error("El correo electrónico no es válido.");
    }

    if (password.length < 12) {
        throw new Error("L acontraseña debe tener al menos 12 carácters.");
    }

    if (Buffer.byteLength(password, "utf-8") > 72) {
        throw new Error("La contraseña no puede superar los 72 bytes.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await prisma.$transaction(
        async (tx) => {
            const wedding = await tx.wedding.upsert({
                where: {
                    slug
                },
                create: {
                    slug,
                    coupleNames
                },
                update: {},
                select: {
                    id: true,
                    slug: true
                }
            });

            const existingAdmin = await tx.admin.findUnique({
                where: {
                    weddingId_email: {
                        weddingId: wedding.id,
                        email
                    }
                }
            });

            if (existingAdmin) {
                throw new Error(
                    "Ya existe un administrador con ese correo para esta boda."
                );
            }

            const admin = await tx.admin.create({
                data: {
                    weddingId: wedding.id,
                    email,
                    passwordHash
                },
                select: {
                    id: true,
                    email: true
                }
            });

            return { wedding, admin };
        },
        {
            maxWait: 15000,
            timeout: 30000
        }
    );

    console.log("Inicializacion completada correctamente.");
    console.log("Boda:", result.admin.email);
    console.log("Administrador:", result.admin.email);
}

main()
    .catch((error: unknown) => {
        console.error("Error durante la inicialización:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });