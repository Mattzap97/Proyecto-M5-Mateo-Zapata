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
