import { z } from "zod";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { ErrorOutputSchema, type ErrorOutput } from "../schemas/schemas";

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
    if(typeof error !== "object" || error === null) {
        return undefined;
    }

    const value = error as Record<string, unknown>;

    if(typeof value.status === "number"){
        return value.status;
    }

    if(typeof value.response === "object" && value.response !== null){
        
        const response = value.response as Record<string, unknown>;
        if( typeof response.status === "number"){
            return response.status;
        }
    }

    return undefined;
}

function getNetworkCode(error: unknown): string | undefined {

    if(
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        typeof error.code === "string"
    ) {
        return error.code
    }

    return undefined;
}


export function toErrorOutput(error: unknown): ErrorOutput {

    if(error instanceof AppError){
        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: error.code,
                message: error.message,
                ...(error.details ? {details: error.details} : {}),
                ...(error.hint ? {hint: error.hint} : {})
            }

        });
    }

    if(error instanceof z.ZodError) {

        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: "VALIDATION_ERROR",
                message: "Los datos de entrada no cumplen el contrato.",
                details: error.issues.map((issue) => ({
                    path: issue.path.map(String).join(".") || "(raíz)",
                    message: issue.message
                })),
                hint: "Revisa los campos indicados y corrige sus valores."
            }
        });

    }

    const status = getHttpStatus(error);



    //Preparando para la integración con octokit
    if(status === 401){

        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: "AUTHENTICATION_ERROR",
                message: "GitHub rechazó las credenciales utilizadas",
                hint: "Verifica el GitHub Personal Access Token."
            }
        });

    }

    if(status === 403){

        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: "PERMISSION_ERROR",
                message: "No tienes los permisos suficientes para realizar esta operación.",
                hint: "verifica los permisos del token y el acceso al repositorio."
            }
        });

    }

    if(status === 404){

        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: "NOT_FOUND",
                message: "El recurso solicitado no fue encontrado.",
                hint: "Verrifica el propietario y el nombre del repositorio."
            }
        });

    }

    if(status === 429){

        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: "RATE_LIMIT_EXCEEDED",
                message: "GitHub ha limitado temporalmente las solicitudes.",
                hint: "Espera el tiempo indicado antes de volver a intentarlo."
            }
        });

    }

    if(status !== undefined && status >= 500){
        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: "GITHUB_API_ERROR",
                message: "GitHub presentó un error al procesar la solicitud.",
                hint: "Intenta nuevamente más tarde."
            }
        });

    }

    const networkCode = getNetworkCode(error);

    const networkCodes= [
        "ECONNRESET",
        "ECONNREFUSED",
        "ENOTFOUND",
        "ETIMEDOUT",
        "EAI_AGAIN"
    ];

    if(networkCode && networkCodes.includes(networkCode)){
        return ErrorOutputSchema.parse({
            ok: false,
            error: {
                code: "NETWORK_ERROR",
                message: "No fue posible establecer comunicación con el servicio.",
                hint: "Verifica tu conexión e intenta nuevamente."
            }
        });

    }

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

export function createToolHandler<TInput, TOutput extends Record<string, unknown>> (
    toolName: string,
    action: (input: TInput) => Promise<TOutput>
):  (input: TInput) => Promise<CallToolResult> {

    return async(input: TInput): Promise<CallToolResult> => {
        
        try{
            const output = await action(input)

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(output, null, 2)
                    }
                ],

                structuredContent: {...output}
            };

        } catch (error: unknown) {
            const errorOutput = toErrorOutput(error);


            //No se registran tokens, credenciales o stack traces en la comunicación STDIO
            console.error(
            `[MCP][${toolName}] ${errorOutput.error.code}: ${errorOutput.error.message}`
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
