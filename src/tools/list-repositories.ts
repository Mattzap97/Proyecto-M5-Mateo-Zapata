import {
    listRepositoriesInputSchema,
    listRepositoriesOutputSchema,
    ListRepositoriesInputJsonSchema,
    ListRepositoriesOutputJsonSchema,
    type ListRepositoriesInput,
    type ListRepositoriesOutput
} from "../schemas/schemas.js"

import { AppError, createToolHandler } from "../errors/index.js"


// HANDLER
async function listRepositoriesHandler(
    _input: ListRepositoriesInput
): Promise<ListRepositoriesOutput> {
    throw new AppError(
        "NOT_IMPLEMENTED",
        "El listado de repositorios estará disponible en la integración con GitHub API."
    );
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
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true
    },

    handler: createToolHandler(
        "list_repositories",
        listRepositoriesHandler
    )

} as const