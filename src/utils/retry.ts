/*=================================================================================================================================================
                                    SISTEMA CENTRALIZADO DE RETRY: EXPONENTIAL BACKOFF
===================================================================================================================================================*/

import type { RetryOptions, AsyncOperation } from "./types.js";
import { logger } from "./logging.js";


// Función auxiliar para esperar
function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}


// Ejecuta una operación con reintentos controlados
export async function withRetry<T>(
    operation: AsyncOperation<T>,
    options: RetryOptions = {}
): Promise<T> {

    const {
        maxAttempts = 3,
        baseDelayMs = 500,
        maxDelayMs = 8000,
        shouldRetry = () => false
    } = options;

    if (
        !Number.isInteger(maxAttempts) ||
        maxAttempts < 1 ||
        baseDelayMs < 0 ||
        maxDelayMs < 0
    ) {
        throw new Error("Configuración de retry inválida.")
    }

    for (
        let attempt = 1;
        attempt <= maxAttempts;
        attempt++
    ) {

        try {
            return await operation()

        } catch (error) {

            //No quedan intentos disponibles
            if (attempt >= maxAttempts) {
                throw error;

            }

            //Comprobar si el error permite reintentar
            const retryAllowed = await shouldRetry(
                error,
                attempt
            );

            if (!retryAllowed) {
                throw error
            }

            // Calcular espera exponencial con posibilidad de retraso personalizado
            const customDelay = options.getDelayMs?.(error, attempt);

            const delay = customDelay ?? Math.min(
                baseDelayMs * Math.pow(2, attempt - 1),
                maxDelayMs
            );


            logger.warn(
                "Reintentando operación",
                { operation: "withRetry" },
                {
                    attempt,
                    nextAttempt: attempt + 1,
                    maxAttempts,
                    delayMs: delay
                }
            );

            await sleep(delay);
        }

    }

    throw new Error("La operación no puedo completarse.")
}