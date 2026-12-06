/*==============================================================================================================================================
                                ARCHIVO ENCARGADO DE CONFIGURAR EL PERSONAL ACCESS TOKEN
==================================================================================================================================================*/

// Centraliza el acceso a través de variables de entorno para evitar hardcodear el PAT directamente en el código fuente

import "dotenv/config";


function required(name: string): string {
    const value = process.env[name]?.trim();
    if (!value) {
        throw new Error(
            `Falta la variable de entorno ${name}. ` +
            `Copia .env.example a .env y completa los valores.`,
        );
    }

    return value;
}


export const env = {

    GITHUB_TOKEN: required("GITHUB_TOKEN"),
    GITHUB_USERNAME: process.env.GITHUB_USERNAME ?? "",
    GITHUB_TEST_REPO: process.env.GITHUB_TEST_REPO ?? "",

};