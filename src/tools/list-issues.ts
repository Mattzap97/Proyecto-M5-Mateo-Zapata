import {
    listIssuesInputSchema,
    listIssuesOutputSchema,
    ListIssuesInputJsonSchema,
    ListIssuesOutputJsonSchema,
    type ListIssuesInput,
    type ListIssuesOutput
} from "../schemas/schemas.js"

import { AppError, createToolHandler } from "../errors/index.js"


//HANDLER
async function listIssuesHandler(
    _input: ListIssuesInput
): Promise<ListIssuesOutput> {
    throw new AppError(
        "NOT_IMPLEMENTED",
        "La consulta de issues estará disponible en la integración de GitHub API.",
        {
            hint: "Verifica el propietario y nombre del repositorio."
        }
    );
}



// TOOL DEFINITION

export const listIssuesTool = {

    name: "list_issues",
    title: "Listar issues abiertos",
    description:
        "Consulta los issues abiertos de un repositorio específico de GitHub" +
        "Requiere propietario y repositorio, con una cantidad opcional de resultados por página" +
        "Utiliza esta herramienta cuando el usuario quiera consultar tareas, errores o solicitudes pendientes.",

    input_schema: ListIssuesInputJsonSchema,
    output_schema: ListIssuesOutputJsonSchema,

    inputZodSchema: listIssuesInputSchema,
    outputZodSchema: listIssuesOutputSchema,

    annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotenteHint: true
    },

    handler: createToolHandler(
        "list_issues",
        listIssuesHandler
    )

} as const;