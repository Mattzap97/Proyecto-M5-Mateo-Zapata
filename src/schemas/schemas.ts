/*========================================================================================================================================================
                                                SCHEMAS DE ZOD PARA CADA TOOL
==============================================================================================================================================================*/
import { z } from "zod";

//==================================================================================================
//                                  VALIDACIONES COMPARTIDAS
//==================================================================================================

const ownerSchema = z
    .string()
    .trim()
    .min(1, "El propietario es obligatorio")
    .max(39, "El propietario no puede superar 39 caracteres")
    .regex(/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/, "El propietario contiene caracteres no permitidos");


const repositoryNameSchema = z
    .string()
    .trim()
    .min(1, "El repositorio es obligatorio")
    .max(100, "El repositorio no puede superar 100 caracteres");


const newRepositoryNameSchema = z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(100, "El nombre no puede superar 100 caracteres")
    .regex(/^[a-zA-Z0-9-]+$/, "Solo se permiten letras, números y guiones");


//=====================================================================================================
//                                     INPUT SCHEMAS
//=====================================================================================================

// 1. Crear repositorio

export const createRepositoryInputSchema = z.object({
    name: newRepositoryNameSchema.describe(
        "Nombre único del nuevo repositorio"
    ),

    description: z.string()
        .trim()
        .min(1, "La descripción es oligatoria")
        .max(350, "La descripción no puede superar 350 caracteres")
        .describe("Descripción del repositorio")

}).strict();



// 2. Crear Issue

export const createIssueInputSchema = z.object({
    owner: ownerSchema.describe("Usuario u organización propietaria"),
    repo: repositoryNameSchema.describe("Nombre del repositorio existente"),

    title: z.string()
        .trim()
        .min(1, "El título es obligatorio")
        .max(100, "El título no puede superar 100 caracteres")
        .describe("Título del nuevo issue"),

    body: z.string()
        .min(1, "El contenido del issue es obligatorio")
        .describe("Descripción detallada del issue en markdown")

}).strict();



// 3. Listar repositorios

export const listRepositoriesInputSchema = z.object({})
    .strict()
    .describe("Lista los repositorios del usuario autenticado");



// 4. Crear commit

export const createCommitInputSchema = z.object({
    owner: ownerSchema.describe("Propietario del repositorio"),
    repo: repositoryNameSchema.describe("Repositorio de destino"),

    path: z.string()
        .trim()
        .min(1, "La ruta del archivo es obligatoria")
        .refine(
            (value) =>
                !value.startsWith("/") &&
                !value.includes("\\") &&
                value.split("/").every(
                    (part) => part.length > 0 && part !== "." && part !== ".."
                ),
            "La ruta del archivo no es válida"
        )
        .describe("Ruta relativa del archivo dentro del repositorio"),

    message: z.string()
        .trim()
        .min(1, "El mensaje del commit es obligatorio")
        .describe("Mensaje descriptivo del commit"),

    content: z.string()
        .describe("Contenido del archivo en texto UTF-8"),

    branch: z.string()
        .trim()
        .min(1, "La rama no puede estar vacía")
        .optional()
        .describe("Rama de destino; utiliza la rama predeterminada si se omite")

}).strict();



// 5. Listar issues

export const listIssuesInputSchema = z.object({
    owner: ownerSchema.describe("Propietario del repositorio"),
    repo: repositoryNameSchema.describe("Repositorio cuyos issues serán consultados"),

    perPage: z.number()
        .int("La cantidad debe ser un entero")
        .min(1, "El mínimo es 1")
        .max(100, "El máximo permitido es 100")
        .optional()
        .describe("Cantidad máxima de issues por consulta")

}).strict();




//================================================================================================
//                                  OUTPUT SCHEMAS
//================================================================================================

const repositoryOutputSchema = z.object({
    id: z.number().int().positive(),
    name: z.string(),
    fullName: z.string(),
    description: z.string().nullable(),
    isPrivate: z.boolean(),
    htmlUrl: z.url(),
    defaultBranch: z.string().nullable(),
    updatedAt: z.iso.datetime()

}).strict()


const issueOutputSchema = z.object({
    id: z.number().int().positive(),
    number: z.number().int().positive(),
    title: z.string(),
    body: z.string().nullable(),
    state: z.enum(["open", "closed"]),
    htmlUrl: z.url(),
    author: z.string(),
    createdAt: z.iso.datetime(),
    labels: z.array(z.string())

}).strict()



//=================================================================================================
//                                 OUTPUT CONTRACTS
//=================================================================================================

export const createRepositoryOutputSchema = z.object({
    repository: repositoryOutputSchema
}).strict()


export const createIssueOutputSchema = z.object({
    issue: issueOutputSchema
}).strict()


export const listRepositoriesOutputSchema = z.object({
    repositories: z.array(repositoryOutputSchema)
}).strict()


export const createCommitOutputSchema = z.object({
    repository: z.string(),
    path: z.string(),
    branch: z.string(),
    sha: z.string(),
    message: z.string(),
    htmlUrl: z.url()

}).strict()


export const listIssuesOutputSchema = z.object({
    repository: z.string(),
    issues: z.array(issueOutputSchema)
}).strict()




//=================================================================================================
//                                  TYPESCRIPT TYPES
//=================================================================================================

// Input schemas
export type CreateRepositoryInput = z.infer<typeof createRepositoryInputSchema>;

export type CreateIssueInput = z.infer<typeof createIssueInputSchema>;

export type ListRepositoriesInput = z.infer<typeof listRepositoriesInputSchema>;

export type CreateCommitInput = z.infer<typeof createCommitInputSchema>;

export type ListIssuesInput = z.infer<typeof listIssuesInputSchema>;


// Output schemas
export type CreateRepositoryOutput = z.infer<typeof createRepositoryOutputSchema>;

export type CreateIssueOutput = z.infer<typeof createIssueOutputSchema>;

export type ListRepositoriesOutput = z.infer<typeof listRepositoriesOutputSchema>;

export type CreateCommitOutput = z.infer<typeof createCommitOutputSchema>;

export type ListIssueOutput = z.infer<typeof listIssuesOutputSchema>;