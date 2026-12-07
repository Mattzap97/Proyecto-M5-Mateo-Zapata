import {
    listRepositoriesInputSchema,
    listRepositoriesOutputSchema,
    ListRepositoriesInputJsonSchema,
    ListRepositoriesOutputJsonSchema,
    type ListRepositoriesInput,
    type ListRepositoriesOutput
} from "../schemas/schemas.js"

import { createToolHandler } from "../errors/index.js"
import { listRepositories } from "../github/operations.js";


// HANDLER
async function listRepositoriesHandler( input: ListRepositoriesInput): Promise<ListRepositoriesOutput> {
    return listRepositories(input)
};


// TOOL DEFINITION

export const listRepositoriesTool = {

    name: "list_repositories",
    title: "Listar repositorios",
    description:
        "Obtiene los repositorios del usuario autenticado en GitHub; incluyendo: nombre, descripción, visibilidad y branch predeterminada. No requiere parámetros. Utiliza esta herramienta cuando el usuario quiera consultar sus repositorios.",

    input_schema: ListRepositoriesInputJsonSchema,
    output_schema: ListRepositoriesOutputJsonSchema,

    inputZodSchema: listRepositoriesInputSchema,
    outputZodSchema: listRepositoriesOutputSchema,

    annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true
    },

    handler: createToolHandler(
        "list_repositories",
        listRepositoriesHandler
    )

} as const