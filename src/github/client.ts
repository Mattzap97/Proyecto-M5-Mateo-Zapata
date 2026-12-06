/*==================================================================================================================================================
                            ARCHIVO ENCARGADO DE VALIDAR LA AUTENTICACIÓN DEL CLIENTE EN GITHUB
====================================================================================================================================================*/

import { Octokit } from "@octokit/rest";
import { env } from "../config/env";


export const octokit: Octokit = new Octokit({ auth: env.GITHUB_TOKEN});


export async function verifyAuth() {

    const {data} = await octokit.rest.users.getAuthenticated();

    console.error(data);

    return {
        login: data.login,
        name: data.name,
        plan: data.plan?.name ?? "unknown",
    };

}


verifyAuth();