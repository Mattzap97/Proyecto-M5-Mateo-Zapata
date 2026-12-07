/*============================================================================================================================================
                GITHUB ERRORS: WRAPPER ENCARGADO DE LA CLASIFICACIÓN DE ERRORES Y RETRY EXPONENCIAL CENTRALIZADO
==============================================================================================================================================*/
import { AppError } from "../errors/index.js";

//================================= TIPOS =====================================

interface GitHubErrorResponse {

    status?: number;
    code?: string;
    message?: string;

    response?: {
        status?: number;
        headers?: Record<string, string | number | undefined>;
    };

}

export interface GitHubRetryOptions {

    retrySafe?: boolean;
    maxAttempts?: number;
    baseDelayMs?: number;

}



//==================================== NORMALIZACIÓN DE ERRORES =======================================

function getErrorDetails(error: unknown): GitHubErrorResponse | undefined {

    if(typeof error !== "object" || error === null) {
        return undefined;
    }

    return error as GitHubErrorResponse;

}


export function getGitHubStatus(error:unknown): number | undefined {

    const details = getErrorDetails(error);
    return details?.status ?? details?.response?.status;

}



//================================= ERRORES DE NETWORK =====================================

function isNetworkError(error: unknown): boolean{

    const details = getErrorDetails(error);

    const networkCodes = [
        "ECONNRESET",
        "ECONNREFUSED",
        "ENOTFOUND",
        "ETIMEOUT",
        "EAI_AGAIN",
        "UND_ERR_CONNECT_TIMEOUT",
        "UND_ERR_SOCKET"
    ];

    return details?.code !== undefined && networkCodes.includes(details.code);

}      



//======================== TRANSIENT ERRORS =================================

function isTransientError(error: unknown): boolean {

    const status = getGitHubStatus(error);

    return(
        (status !== undefined && status >= 500) || isNetworkError(error)
    );

}



//==================================== WRAPPER DE ERRORES =========================================

export function normalizeGitHubError(error: unknown): AppError {

    if(error instanceof AppError) {
        return error;
    }

    const details = getErrorDetails(error);
    const status = getGitHubStatus(error);

    const message = details?.message?.toLowerCase() ?? "";
    const headers = details?.response?.headers ?? {};

    const remaining = String(
        headers["x-ratelimit-remaining"] ?? ""
    );

    const retryAfter = headers["retry-after"];


    //401: Autenticación
    if(status === 401){

        return new AppError(
            "AUTHENTICATION_ERROR",
            "GitHub rechazó las credenciales utilizadas.",
            {
                hint: "Verifica el GitHub Personal Access Token."
            }
        );
    }

    // 403 / 429: Rate limiting o permisos
    const rateLimited =
        remaining === "0" ||
        retryAfter !== undefined ||
        message.includes("secondary rate limit") ||
        message.includes("rate limit exceeded");
    
    if(status === 429 || (status === 403 && rateLimited)){

        return new AppError(
            "RATE_LIMIT_EXCEEDED",
            "GitHub ha limitado temporalmente las solicitudes.",
            {
                hint: "Espera el tiempo indicado antes de volver a intentar."
            }
        );

    }

    // 403: permisos insuficientes
    if(status === 403) {

        return new AppError(
            "PERMISSION_ERROR",
            "No tienes los permisos suficientes para realizar esta operación.",
            {
                hint: "Revisa los permisos del token y el acceso al repositorio."
            }
        );

    }

    // 404: recurso inexistente
    if(status === 404) {

        return new AppError(
            "NOT_FOUND",
            "El repositorio o recurso solicitado no fue encontrado.",
            {
                hint: "Comprueba el propietario y nombre del repositorio."
            }
        );

    }

    // 422: Validación rechazada por GitHub
    if(status === 422) {

        return new AppError(
            "VALIDATION_ERROR",
            "GitHub rechazó los datos enviados.",
            {
                hint: "Revisa los par'ametros y las restricciones del recurso."
            }
        );

    }

    // 409: Conflicto
    if(status === 409) {

        return new AppError(
            "GITHUB_API_ERROR",
            "GitHub detectó un conflicto al procesar la operación.",
            {
                hint: "Comprueba el estado actual del repositorio o archivo."
            }
        );

    }

    // 5xx: Error del servidor GitHub
    if(status !== undefined && status >= 500){

        return new AppError(
            "GITHUB_API_ERROR",
            "GitHub presentó un problema al procesar la solicitud.",
            {
                hint: "Intenta nuevamente más tarde."
            }
        );

    }

    // Errores de conexión
    if(isNetworkError(error)) {

        return new AppError(
            "NETWORK_ERROR",
            "No fue posible establecer conexión con GitHub.",
            {
                hint: "Comprueba tu conexión a internet."
            }
        );

    }

    // Error no clasificado
    return new AppError (
        "GITHUB_API_ERROR",
        "Se produjo un error inesperado al comunicarse con GitHub.",
        {
            hint: "Revisa los registros del servidor para investigar el problema."
        }
    );


}



//======================== EXPONENTIAL BACKOFF + ERROR HANDLING ================================

export async function withGitHubErrorHandling<T>(
    operationName: string,
    operation: () => Promise<T>,
    options: GitHubRetryOptions = {}
): Promise<T> {

    const retrySafe = options.retrySafe ?? false;

    const maxAttempts = retrySafe ? options.maxAttempts ?? 3 : 1;

    const baseDelayMs = options.baseDelayMs ?? 500;

    let attempt = 0;

    while(true) {
        attempt++;

        try {
            return await operation();

        } catch (error: unknown) {

            if(
                !retrySafe ||
                !isTransientError ||
                attempt >= maxAttempts
            ) {
                const appError = normalizeGitHubError(error);

                console.error(
                    `[GitHub][${operationName}] ${appError.code}`
                );

                throw appError;
            }

            const delay =  baseDelayMs * 2 ** (attempt - 1);

            console.error(
                `[GitHub][${operationName}] Error transitorio. ` +
                `Reintento ${attempt}/${maxAttempts - 1} en ${delay} ms.`
            );

            await new Promise<void>((resolve) => {
                setTimeout(resolve, delay);
            });

        }

    }
    
}