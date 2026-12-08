/*===============================================================================================================================================
                                            TIPOS COMPARTIDOS DEL PROYECTO
==================================================================================================================================================*/

// Niveles disponibles para el sistema de logs
export type logLevel = "INFO" | "WARN" | "ERROR";


// Contexto opcional para identificar donde ocurre un evento
export interface LogContext {
    tool?: string,
    operation?: string,
    requestId?: string
}


// Configuración del sistema de reintentos
export interface RetryOptions {
    maxAttempts?: number,          
    baseDelayMs?: number,           //Tiempo inicial de espera
    maxDelayMs?: number,            //Tiempo máximo de espera

    shouldRetry?: (                 //Determina si un error permite reintentar
        error: unknown,
        attempt: number
    ) => boolean | Promise<boolean>;

    getDelayMs?: (
        error: unknown,
        attempt: number,
    ) => number | undefined;
}


//Resultado de una operación genérica
export type AsyncOperation<T> = () => Promise<T>;