import {
    createRepositoryInputSchema,
    createRepositoryOutputSchema,
    CreateRepositoryInputJsonSchema,
    CreateRepositoryOutputJsonSchema,
    type CreateRepositoryInput,
    type CreateRepositoryOutput
} from "../schemas/schemas.js"

import { createToolHandler } from "../errors/index.js"

import { createRepository } from "../github/operations.js";

// HANDLER
async function createRepositoryHandler( input: CreateRepositoryInput ): Promise<CreateRepositoryOutput> {

    return createRepository(input)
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