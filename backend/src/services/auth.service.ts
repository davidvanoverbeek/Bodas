import "dotenv/config";

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"; 

import { prisma } from "../config/database.js";
import {
    getJwtSecret,
    JWT_AUDIENCE,
    JWT_EXPIRES_IN_SECONDS,
    JWT_ISSUER
} from "../config/jwt.js";

import type { LoginInput } from "../schemas/auth.schema.js";

export async function loginAdmin(data: LoginInput) {
    const wedding = await prisma.wedding.findUnique({
        where: {
            slug: data.weddingSlug
        },
        select: {
            id: true
        }
    });

    if (!wedding) {
        return null;
    }

    const admin = await prisma.admin.findUnique({
        where: {
            weddingId_email: {
                weddingId: wedding.id,
                email: data.email
            }
        },
        select: {
            id: true,
            email: true,
            passwordHash: true,
            weddingId: true
        }
    });

    if (!admin) {
        return null;
    }

    const passwordMatches = await bcrypt.compare(
        data.password,
        admin.passwordHash
    );

    if (!passwordMatches) {
        return null;
    }

    const accessToken = jwt.sign(
        {
            weddingId: admin.weddingId
        },
        getJwtSecret(),
        {
            algorithm: "HS256",
            subject: admin.id,
            issuer: JWT_ISSUER,
            audience: JWT_AUDIENCE,
            expiresIn: JWT_EXPIRES_IN_SECONDS
        }
    );

    return {
        accessToken,
        tokenType: "Bearer",
        expiresIn: JWT_EXPIRES_IN_SECONDS,
        admin: {
            id: admin.id,
            email: admin.email,
            weddingId: admin.weddingId
        }
    };
}