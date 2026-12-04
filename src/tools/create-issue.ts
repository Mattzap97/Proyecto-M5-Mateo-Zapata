import{
    createIssueInputSchema,
    createIssueOutputSchema,
    CreateIssueInputJsonSchema,
    CreateIssueOutputJsonSchema,
    type CreateIssueInput,
    type CreateIssueOutput
} from "../schemas/schemas.js"

import { AppError, createToolHandler } from "../errors/index.js"


//HANDLER
async function createIssueHandler(
    _input: CreateIssueInput
): Promise<CreateIssueOutput> {
    throw new AppError(
        "NOT_IMPLEMENTED",
        "La creación de issues estará disponible en la integración con GitHub API.",
        {
            hint: "Verifica el propietario y el repositorio antes de ejecutar esta operación."
        }
    );
}




//TOOL DEFINITION

export const createIssueTool = {

    name: "create_issue",
    title: "Crear issue",
    description:
        "Abre un nuevo issue dentro de un repositorio existente en GitHub. Requiere propietario, repositorio, título y descripción. Utiliza esta herramienta para registrar errores, tareas pendientes o solicitudes de mejora.",
    
    input_schema: CreateIssueInputJsonSchema,
    output_schema: CreateIssueOutputJsonSchema,

    inputZodSchema: createIssueInputSchema,
    outputZodSchema: createIssueOutputSchema,

    annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false
    },

    handler: createToolHandler(
        "create_issue",
        createIssueHandler
    )

} as const;