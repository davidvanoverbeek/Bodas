import type {
    Request,
    Response,
    NextFunction
} from "express";

export function notFoundHandler(
    req: Request,
    res: Response
): void {

    res.status(404).json({
        success: false,
        message: "La ruta solicitada no existe."
    });
}

export function errorHandler(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {

    if (res.headersSent) {
        next(error);
        return;
    }

    const isDevelopment = process.env.NODE_ENV !== "production";

    const errorName = error instanceof Error
        ? error.name
        : "UnknownError";

    console.error("[API_ERROR]", {
        method: req.method,
        route: req.route?.path ?? "unmatched",
        name: errorName,
        ...(isDevelopment && error instanceof Error
            ? {
                message: error.message,
                stack: error.stack
            }
            : {})
    });

    res.status(500).json({
        success: false,
        message: "Se ha producido un error interno del servidor."
    });
}