/*========================================================================================================================================================
                                                SCHEMAS DE ZOD PARA CADA TOOL
==============================================================================================================================================================*/
import { toJSONSchema, z } from "zod";

//==================================================================================================
//                                  VALIDACIONES COMPARTIDAS
//==================================================================================================

const ownerSchema = z
    .string()
    .trim()
    .min(1, "El propietario es obligatorio")
    .max(39, "El propietario no puede superar 39 caracteres")
    .regex(/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/, "El nombre del propietario no tiene un formato válido");


const repositoryNameSchema = z
    .string()
    .trim()
    .min(1, "El repositorio es obligatorio")
    .max(100, "El repositorio no puede superar 100 caracteres")
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/, "El nombre del repositorio contiene caracteres no permitidos");


const newRepositoryNameSchema = z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(100, "El nombre no puede superar 100 caracteres")
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, "El nombre solo permite letras, números, puntos, guiones y guiones bajos; debe comenzar con una letra o un número.");


//=====================================================================================================
//                                     INPUT SCHEMAS
//=====================================================================================================

// 1. Crear repositorio

export const createRepositoryInputSchema = z.object({
    name: newRepositoryNameSchema.describe(
        "Nombre único del nuevo repositorio de GitHub"
    ),

    description: z
        .string()
        .trim()
        .min(1, "La descripción es oligatoria")
        .max(350, "La descripción no puede superar 350 caracteres")
        .describe("Descripción del repositorio")

}).strict();



// 2. Crear Issue

export const createIssueInputSchema = z.object({
    owner: ownerSchema.describe("Usuario u organización propietaria del repositorio"),
    repo: repositoryNameSchema.describe("Nombre del repositorio existente"),

    title: z
        .string()
        .trim()
        .min(1, "El título es obligatorio")
        .max(100, "El título no puede superar 100 caracteres")
        .describe("Título del nuevo issue"),

    body: z
        .string()
        .min(1, "El contenido del issue es obligatorio")
        .describe("Descripción detallada del issue en markdown")

}).strict();



// 3. Listar repositorios

export const listRepositoriesInputSchema = z
    .object({})
    .strict()
    .describe("Lista los repositorios del usuario autenticado");



// 4. Crear commit

export const createCommitInputSchema = z.object({
    owner: ownerSchema.describe("Propietario del repositorio"),
    repo: repositoryNameSchema.describe("Repositorio de destino"),

    path: z
        .string()
        .trim()
        .min(1, "La ruta del archivo es obligatoria")
        .regex(
            /^(?!\/)(?!\.\.?($|\/))(?!.*\/\.\.?($|\/))(?!.*\/\/)[^\\]+$/,
            "La ruta debe ser relativa y no puede contener segmentos . o .."
        )
        .describe("Ruta relativa del archivo dentro del repositorio"),

    message: z
        .string()
        .trim()
        .min(1, "El mensaje del commit es obligatorio")
        .describe("Mensaje descriptivo del commit"),

    content: z
        .string()
        .describe("Contenido del archivo en texto UTF-8"),

    branch: z
        .string()
        .trim()
        .min(1, "La rama no puede estar vacía")
        .optional()
        .describe("Rama de destino; utiliza la rama predeterminada si se omite")

}).strict();



// 5. Listar issues

export const listIssuesInputSchema = z.object({
    owner: ownerSchema.describe("Propietario del repositorio"),
    repo: repositoryNameSchema.describe("Repositorio cuyos issues serán consultados"),

    perPage: z
        .number()
        .int("La cantidad debe ser un número entero")
        .min(1, "El mínimo es 1")
        .max(100, "El máximo permitido es 100")
        .default(30)
        .describe("Cantidad máxima de issues por consulta")

}).strict();




//================================================================================================
//                                  OUTPUT SCHEMAS
//================================================================================================

export const repositoryOutputSchema = z.object({
    id: z.number().int().positive(),
    name: z.string(),
    fullName: z.string(),
    description: z.union([
        z.string(),
        z.null()
    ]),
    isPrivate: z.boolean(),
    htmlUrl: z.url(),
    defaultBranch: z.union([
        z.string(),
        z.null()
    ]),
    updatedAt: z.iso.datetime()

}).strict()


export const issueOutputSchema = z.object({
    id: z.number().int().positive(),
    number: z.number().int().positive(),
    title: z.string(),
    body: z.string().min(0).nullable(),
    state: z.enum(["open", "closed"]),
    htmlUrl: z.url(),
    author: z.string(),
    createdAt: z.iso.datetime(),
    labels: z.array(z.string())

}).strict()



//=================================================================================================
//                                 SUCCESS OUTPUT SCHEMAS
//=================================================================================================

// 1. Crear Repositorio

export const createRepositoryOutputSchema = z.object({
    ok: z.literal(true),
    data: repositoryOutputSchema,
    meta: z.object({
        createdAt: z.iso.datetime()
    }),
    warnings: z.array(z.string())

}).strict();


// 2. Crear issue

export const createIssueOutputSchema = z.object({
    ok: z.literal(true),
    data: issueOutputSchema,
    meta: z.object({
        createdAt: z.iso.datetime()
    }),
    warnings: z.array(z.string())

}).strict();


// 3. Listar repositorios

export const listRepositoriesOutputSchema = z.object({
    ok: z.literal(true),
    data: z.array(repositoryOutputSchema),
    meta: z.object({
        total: z.number().int().nonnegative()
    }),
    warnings: z.array(z.string())

}).strict();


export const createCommitOutputSchema = z.object({
    ok: z.literal(true),

    data: z.object({
        repository: z.string(),
        path: z.string(),
        branch: z.string(),
        commitSha: z.string(),
        message: z.string(),
        commitUrl: z.url()

    }).strict(),

    meta: z.object({
        operation: z.enum(["created", "updated"])
    }),

    warnings: z.array(z.string())

}).strict();



// 5. Listar Issues

export const listIssuesOutputSchema = z.object({
    ok: z.literal(true),
    data: z.array(issueOutputSchema),
    meta: z.object({
        total: z.number().int().nonnegative(),
        perPage: z.number().int().positive()
    }),

    warnings: z.array(z.string())

}).strict();



//=================================================================================================
//                                  ERROR OUTPUT SCHEMA
//=================================================================================================

export const ErrorOutputSchema = z.object({
    ok: z.literal(false),

    error: z.object({
        code: z.enum([
            "VALIDATION_ERROR",
            "AUTHENTICATION_ERROR",
            "PERMISSION_ERROR",
            "NOT_FOUND",
            "RATE_LIMIT_EXCEEDED",
            "GITHUB_API_ERROR",
            "NETWORK_ERROR",
            "NOT_IMPLEMENTED",
            "INTERNAL_ERROR"
        ]),

        message: z.string(),

        details: z.array(z.object({
            path: z.string(),
            message: z.string()
        }).strict()
        ).optional(),

        hint: z.string().optional()
    }).strict()

}).strict();



//=================================================================================================
//                                  toJSONSchema GENERATION
//=================================================================================================

// INPUT: Refleja los datos que puede enviar el cliente

export const CreateRepositoryInputJsonSchema = toJSONSchema(createRepositoryInputSchema);
export const CreateIssueInputJsonSchema = toJSONSchema(createIssueInputSchema);
export const ListRepositoriesInputJsonSchema = toJSONSchema(listRepositoriesInputSchema);
export const CreateCommitInputJsonSchema = toJSONSchema(createCommitInputSchema);
export const ListIssuesInputJsonSchema = toJSONSchema(listIssuesInputSchema);

// OUTPUT: Refleja los datos que devuelve cada herramienta

export const CreateRepositoryOutputJsonSchema = toJSONSchema(createRepositoryOutputSchema);
export const CreateIssueOutputJsonSchema = toJSONSchema(createIssueOutputSchema);
export const ListRepositoriesOutputJsonSchema = toJSONSchema(listRepositoriesOutputSchema);
export const CreateCommitOutputJsonSchema = toJSONSchema(createCommitOutputSchema);
export const ListIssuesOutputJsonSchema = toJSONSchema(listIssuesOutputSchema)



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

export type ListIssuesOutput = z.infer<typeof listIssuesOutputSchema>;


export type ErrorOutput = z.infer<typeof ErrorOutputSchema>;