import {
    createCommitInputSchema,
    createCommitOutputSchema,
    CreateCommitInputJsonSchema,
    CreateCommitOutputJsonSchema,
    type CreateCommitInput,
    type CreateCommitOutput,
} from "../schemas/schemas.js"

import { createToolHandler } from "../errors/index.js";
import { createCommit } from "../github/operations.js";



// HANDLER
async function createCommitHandler(input: CreateCommitInput): Promise<CreateCommitOutput> {
    return createCommit(input);
}


// TOOL DEFINITION

export const createCommitTool = {

    name: "create_commit",
    title: "Crear commit",
    description:
        "Crea un archivo nuevo o modifica uno existente en un repositorio de GitHub mediante un commit. Requiere propietario, repositorio, ruta relativa, contenido del archivo y mensaje del commit, la rama es opcional. Utiliza esta herramienta cuando el usuario solicite agregar o actualizar archivos.",

    input_schema: CreateCommitInputJsonSchema,
    output_schema: CreateCommitOutputJsonSchema,

    inputZodSchema: createCommitInputSchema,
    outputZodSchema: createCommitOutputSchema,

    annotations: {
        readOnlyHint: false,                //Solamente consulta información
        destructiveHint: true,              //No elimina ni modifica datos
        idempotentHint: false               //Repetir la consulta no genera efectos secundarios
    },

    handler: createToolHandler(
        "create_commit",
        createCommitHandler
    )

} as const;