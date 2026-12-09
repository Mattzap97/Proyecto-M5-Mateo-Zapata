import { z } from "zod";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { ErrorOutputSchema, type ErrorOutput } from "../schemas/schemas.js";
import { logger } from "../utils/logging.js";

//================================ ERROR TYPES ===========================================

export type AppErrorCode = ErrorOutput["error"]["code"];

type ErrorDetail = NonNullable<ErrorOutput["error"]["details"]>[number];

interface AppErrorOptions {
    hint?: string,
    details?: ErrorDetail[];
}

export class AppError extends Error {
    public readonly code: AppErrorCode;
    public readonly hint: string | undefined;
    public readonly details: ErrorDetail[] | undefined;

    constructor(
        code: AppErrorCode,
        message: string,
        options: AppErrorOptions = {}
    ) {
        super(message);

        this.name = "AppError";
        this.code = code;
        this.hint = options.hint;
        this.details = options.details;
    }
}



//========================================= ERROR NORMALIZATION ======================================


function getHttpStatus(error: unknown): number | undefined {

    if (typeof error !== "object" || error === null) {
        return undefined;
    }

    const value = error as Record<string, unknown>;

    if (typeof value.status === "number") {
        return value.status;
    }

    if (
        typeof value.response === "object" &&
        value.response !== null
    ) {
        const response = value.response as Record<string, unknown>;

        if (typeof response.status === "number") {
            return response.status;
        }
    }

    return undefined;
}


export function toErrorOutput(error: unknown): ErrorOutput {

    if (error instanceof AppError) {

        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: error.code,
                message: error.message,
                ...(error.details ? { details: error.details } : {}),
                ...(error.hint ? { hint: error.hint } : {})
            }

        });

    }

    if (error instanceof z.ZodError) {

        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: "VALIDATION_ERROR",
                message: "Los datos de entrada no cumplen con el contrato.",
                details: error.issues.map(issue => ({
                    path: issue.path.map(String).join(".") || "(raíz)",
                    message: issue.message
                })),

                hint: "Revisa los campos indicados."
            }

        });

    }

    //Error HTTP 404
    const status = getHttpStatus(error);

    if (status === 404) {
        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: "NOT_FOUND",
                message: "El recurso solicitado no fue encontrado",
                hint: "Comprueba el propietario y nombre del repositorio"
            }

        });
    }

    logger.error("Error interno no clasificado", undefined, error);

    return ErrorOutputSchema.parse({
        ok: false,
        error: {
            code: "INTERNAL_ERROR",
            message: "Ocurrió un error inesperado durante la operación.",
            hint: "Revisa los registros del servidor para investigar el problema."
        }

    });

}


//=================================== COMMON TOOL HANDLER ===========================================

export function createToolHandler<TInput, TOutput extends Record<string, unknown>>(
    toolName: string,
    action: (input: TInput) => Promise<TOutput>
): (input: TInput) => Promise<CallToolResult> {

    return async (input: TInput): Promise<CallToolResult> => {

        try {
            const output = await action(input)

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(output, null, 2)
                    }
                ],

                structuredContent: { ...output }
            };

        } catch (error: unknown) {
            const errorOutput = toErrorOutput(error);


            //No se registran tokens, credenciales o stack traces en la comunicación STDIO
            logger.error(
                `Error ejecutando tool: ${toolName}`,
                { tool: toolName },
                { code: errorOutput.error.code }
            );

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(errorOutput, null, 2)
                    }
                ],

                isError: true
            };
        }

    };

}
