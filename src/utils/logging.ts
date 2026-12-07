/*=================================================================================================================================================
                                            SISTEMA CENTRALIZADO DE LOGGING
====================================================================================================================================================*/

import type { logLevel, LogContext } from "./types.js";


// Evita registrar credencisles y tokens
function sanitize(value: unknown): unknown {

    const sensitiveKeys = /token|authorization|password|secret|api.?key|credential/i;

    if (value instanceof Error) {
        return {
            name: value.name,
            message: sanitize(value.message)
        };
    }

    if (typeof value === "string") {
        return value
            .replace(
                /\b(?:gh[pousr]_[A-Za-z0-9_]+|github_pat_[A-Za-z0-9_]+)\b/g,
                "[REDACTED]"
            )
            .replace(
                /Bearer\s+\S+/gi,
                "Bearer [REDACTED]"
            );
    }

    if (Array.isArray(value)) {
        return value.map(item => sanitize(item));
    }

    if (value !== null && typeof value === "object") {

        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [
                key,
                sensitiveKeys.test(key)
                    ? "[REDACTED]"
                    : sanitize(item)
            ])
        );

    }

    return value;

}


// Función general de registro
function writeLog(
    level: logLevel,
    message: string,
    context?: LogContext,
    details?: unknown
): void {

    const entry = {
        timestamp: new Date().toISOString(),
        level,
        message,
        context: context ? sanitize(context) : undefined,
        details: details !== undefined ? sanitize(details) : undefined
    };


    process.stderr.write(
        JSON.stringify(entry) + "\n"
    );

}


//métodos públicos del logger
export const logger = {

    info(
        message: string,
        context?: LogContext,
        details?: unknown
    ): void {
        writeLog("INFO", message, context, details);
    },

    warn(
        message: string,
        context?: LogContext,
        details?: unknown
    ): void {
        writeLog("WARN", message, context, details)
    },

    error(
        message: string,
        context?: LogContext,
        details?: unknown
    ): void {
        writeLog("ERROR", message, context, details)
    }
}
