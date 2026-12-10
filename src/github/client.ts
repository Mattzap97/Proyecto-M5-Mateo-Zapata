/*==================================================================================================================================================
                            ARCHIVO ENCARGADO DE VALIDAR LA AUTENTICACIÓN DEL CLIENTE EN GITHUB
====================================================================================================================================================*/

import { Octokit } from "@octokit/rest";
import { throttling } from "@octokit/plugin-throttling";
import { env } from "../config/env";


//============================= CONFIGURACIÓN, AUTENTICACIÓN Y CONTROL DE RATE LIMITING =======================================

// Extensión del cliente con control de solicitudes
const GithubOctokit = Octokit.plugin(throttling);


export const octokit = new GithubOctokit({

    auth: env.GITHUB_TOKEN,
    userAgent: "github-mcp-server/1.0.0",

    throttle: {

        // Límite principal de GitHub
        onRateLimit: (retryAfter, options, client, retryCount) => {
            client.log.warn(
                `[GitHub] Rate Limit: ${options.method} ${options.url}`
            );

            if (retryCount < 1) {
                client.log.warn(
                    `[GitHub] Reintentando después de ${retryAfter} segundos.`
                );

                return true;
            }

            return false;

        },

        // Límite secundario de GitHub
        onSecondaryRateLimit: (retryAfter, options, client) => {
            const retryCount = options.request.retryCount ?? 0;

            client.log.warn(
                `[GitHub] Límite secundario: ${options.method} ${options.url}`
            );

            if (retryCount < 1) {
                client.log.warn(
                    `[GitHub] Reintentando después de ${retryAfter} segundos.`
                );

                return true;
            }

            return false;
        }
    }

});



//================================== VERIFICACIÓN EXPLÍCITA DE LA AUTENTICACIÓN =========================================

export async function verifyAuth() {
    const { data } =
        await octokit.rest.users.getAuthenticated();

    return {

        login: data.login,
        name: data.name,
        plan: data.plan?.name ?? "unknown"

    };

}


verifyAuth();