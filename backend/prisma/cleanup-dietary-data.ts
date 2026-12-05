import "dotenv/config";

import { prisma } from "../src/config/database.js";

async function main() {
    const retentionDays = Number(
        process.env.DIETARY_DATA_RETENTION_DAYS ?? 30
    );

    if (
        !Number.isInteger(retentionDays) ||
        retentionDays < 0 ||
        retentionDays > 3650
    ) {
        throw new Error("El plazo de conservación no es válido.");
    }

    // Fecha límite: fecha de la boda más el plazo establecido.
    const cutoffDate = new Date(
        Date.now() - retentionDays * 24 * 60 * 60 * 1000
    );

    const where = {
        dietaryRequirements: {
            not: null
        },
        rsvp: {
            is: {
                invitation: {
                    is: {
                        wedding: {
                            is: {
                                weddingDate: {
                                    lte: cutoffDate
                                }
                            }
                        }
                    }
                }
            }
        }
    };

    const total = await prisma.attendee.count({
        where
    });

    console.log("LIMPIEZA DE DATOS ALIMENTARIOS");
    console.log("--------------------------------");
    console.log("Plazo de conservación:", retentionDays, "días");
    console.log("Fecha límite:", cutoffDate.toISOString());
    console.log("Registros afectados:", total);

    // Por defecto solamente mostramos una simulación.
    const execute = process.argv.includes("--execute");

    if (!execute) {
        console.log("\nModo simulación.");
        console.log("No se ha modificado ningún dato.");
        console.log("Utiliza --execute para aplicar la limpieza.");
        return;
    }

    const result = await prisma.attendee.updateMany({
        where,
        data: {
            dietaryRequirements: null
        }
    });

    console.log("\nLimpieza completada.");
    console.log("Registros modificados:", result.count);
}

main()
    .catch((error: unknown) => {
        console.error("Error durante la limpieza:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });