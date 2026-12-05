import {
    createRepositoryInputSchema,
    createRepositoryOutputSchema,
    CreateRepositoryInputJsonSchema,
    CreateRepositoryOutputJsonSchema,
    type CreateRepositoryInput,
    type CreateRepositoryOutput
} from "../schemas/schemas.js"

import { AppError, createToolHandler } from "../errors/index.js"

// HANDLER
async function createRepositoryHandler(
    _input: CreateRepositoryInput
): Promise<CreateRepositoryOutput> {
    throw new AppError(
        "NOT_IMPLEMENTED",
        "La creación de repositorios estará disponible en la integración con GitHub API.",
        {
            hint: "La herramienta ya está registrada, pero todavía no ejecuta operaciones en GitHub."
        }
    );
}



// TOOL DEFINITION

export const createRepositoryTool = {

    name: "create_repository",
    title: "Crear repositorio",
    description: 
        "Crea un nuevo repositorio en la cuenta de GitHub del usuario autenticado. Usa esta herramienta cuando el usuario solicite crear un nuevo repositorio.",
    
    input_schema: CreateRepositoryInputJsonSchema,
    output_schema: CreateRepositoryOutputJsonSchema,

    inputZodSchema: createRepositoryInputSchema,
    outputZodSchema: createRepositoryOutputSchema,

    annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false
    },

    handler: createToolHandler(
        "create_repository",
        createRepositoryHandler
    )

} as const;