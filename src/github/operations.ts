/*==================================================================================================================================================
                                            GITHUB OPERATIONS
                        Funciones de negocio que consumen GitHub API REST mediante Octokit
=======================================================================================================================================================*/

import { Buffer } from "node:buffer";
import { octokit } from "./client.js"
import { getGitHubStatus, withGitHubErrorHandling } from "./errors";
import { AppError } from "../errors";
import type {
    CreateRepositoryInput,
    CreateRepositoryOutput,
    CreateIssueInput,
    CreateIssueOutput,
    ListRepositoriesInput,
    ListRepositoriesOutput,
    CreateCommitInput,
    CreateCommitOutput,
    ListIssuesInput,
    ListIssuesOutput
} from "../schemas/schemas.js";



//============================ GITHUB RESPONSE TYPES ================================

type GitHubRepository =
    | Awaited<ReturnType<typeof octokit.rest.repos.createForAuthenticatedUser>>["data"]
    | Awaited<ReturnType<typeof octokit.rest.repos.listForAuthenticatedUser>>["data"][number];

type GitHubIssue = Awaited<ReturnType<typeof octokit.rest.issues.create>>["data"];



//========================== DATA MAPPERS =================================

// Transforma el repositorio de GitHub a nuestro contrato
function mapRepository(repository: GitHubRepository): CreateRepositoryOutput["data"] {

    return {
        id: repository.id,
        name: repository.name,
        fullName: repository.full_name,
        description: repository.description,
        isPrivate: repository.private,
        htmlUrl: repository.html_url,
        defaultBranch: repository.default_branch,
        updatedAt: repository.updated_at ?? repository.created_at ?? new Date(0).toISOString()
    };

}


// Transforma un issue de GitHub a nuestro contrato
function mapIssue(issue: GitHubIssue): CreateIssueOutput["data"] {

    return {
        id: issue.id,
        number: issue.number,
        title: issue.title,
        body: issue.body ?? null,
        state: issue.state === "closed" ? "closed" : "open",
        htmlUrl: issue.html_url,
        author: issue.user?.login ?? "unknown",
        createdAt: issue.created_at,

        labels: issue.labels.flatMap((label) => {
            if (typeof label === "string") {
                return [label]
            }

            return label.name ? [label.name] : [];
        })
    };

}



// 1. CREATE REPOSITORY
export async function createRepository(input: CreateRepositoryInput): Promise<CreateRepositoryOutput> {

    return withGitHubErrorHandling(
        "create_repository",
        async () => {

            const { data } =
                await octokit.rest.repos.createForAuthenticatedUser({
                    name: input.name,
                    description: input.description,
                    auto_init: true   //GitHub inicializa automáticamente el repositorio con un README
                });

            return {
                ok: true,
                data: mapRepository(data),
                meta: {
                    createdAt: data.created_at
                },
                warnings: []
            };
        },

        {
            retrySafe: false
        }

    );

}


// 2. CREATE ISSUE
export async function createIssue(input: CreateIssueInput): Promise<CreateIssueOutput> {

    return withGitHubErrorHandling(
        "create_issue",
        async () => {

            const { data } =
                await octokit.rest.issues.create({
                    owner: input.owner,
                    repo: input.repo,
                    title: input.title,
                    body: input.body
                });

            return {
                ok: true,
                data: mapIssue(data),
                meta: {
                    createdAt: data.created_at
                },
                warnings: []
            };
        },

        {
            retrySafe: false
        }

    );

}


// 3. LIST REPOSITORIES
export function listRepositories(_input: ListRepositoriesInput): Promise<ListRepositoriesOutput> {

    return withGitHubErrorHandling(
        "list_repositories",
        async () => {

            //Pagination: obtiene todas las páginas disponibles
            const repositories = await octokit.paginate(
                octokit.rest.repos.listForAuthenticatedUser,
                {
                    per_page: 100,
                    sort: "updated",
                    direction: "desc"
                }
            );

            const mappedRepositories = repositories.map(mapRepository);

            return {
                ok: true,
                data: mappedRepositories,
                meta: {
                    total: mappedRepositories.length
                },
                warnings: []
            };
        },

        {
            retrySafe: true
        }

    );

}


// 4. CREATE COMMIT
export async function createCommit(input: CreateCommitInput): Promise<CreateCommitOutput> {

    return withGitHubErrorHandling(
        "create_commit",
        async () => {

            //consultar el repositorio
            const { data: repository } =
                await octokit.rest.repos.get({
                    owner: input.owner,
                    repo: input.repo
                });


            //Detectar si el repositorio todavía está vacío
            const isEmptyRepository = repository.size === 0;

            //resolver la rama
            const branch = input.branch ?? repository.default_branch ?? (isEmptyRepository ? "main" : undefined)

            if (!branch) {
                throw new AppError(
                    "GITHUB_API_ERROR",
                    "El repositorio todavía no tiene una rama predeterminada",
                    {
                        hint: "Indica explícitamente la rama que deseas utilizar."
                    }
                );
            }

            //verificar que la rama exista únicamente si el repositorio ya tiene contenido
            if (!isEmptyRepository) {

                await octokit.rest.repos.getBranch({
                    owner: input.owner,
                    repo: input.repo,
                    branch
                });

            }

            //comprobar si el archivo ya existe
            let existingSha: string | undefined;
            if (!isEmptyRepository) {

                try {

                    const { data: currentFile } =
                        await octokit.rest.repos.getContent({
                            owner: input.owner,
                            repo: input.repo,
                            path: input.path,
                            ref: branch
                        });

                    if (Array.isArray(currentFile)) {
                        throw new AppError(
                            "VALIDATION_ERROR",
                            "La ruta indicada corresponde a un directorio.",
                            {
                                hint: "Indica la ruta de un archivo, incluyendo su nombre."
                            }
                        );
                    }

                    if (currentFile.type !== "file") {
                        throw new AppError(
                            "VALIDATION_ERROR",
                            "La ruta indicada no corresponde a un archivo regular."
                        );
                    }

                    existingSha = currentFile.sha;

                } catch (error: unknown) {

                    //solo un 404 al consultar el archivo se interpreta como que todavía no existe
                    if (getGitHubStatus(error) !== 404) {
                        throw error;
                    }

                }

            }


            //codificar el contenido en Base64
            const encodedContent = Buffer
                .from(input.content, "utf8")
                .toString("base64");

            //crear el archivo o actualizarlo
            const { data: result } =
                await octokit.rest.repos.createOrUpdateFileContents({
                    owner: input.owner,
                    repo: input.repo,
                    path: input.path,
                    message: input.message,
                    content: encodedContent,
                    branch,

                    ...(existingSha ? { sha: existingSha } : {})   //GitHub exige el SHA para actualizar un archivo que ya existe
                });

            if (!result.commit.sha || !result.commit.html_url) {
                throw new AppError(
                    "GITHUB_API_ERROR",
                    "GitHub no devolvió el SHA o la URL del commit creado."
                );
            }

            return {
                ok: true,
                data: {
                    repository: `${input.owner}/${input.repo}`,
                    path: input.path,
                    branch,
                    commitSha: result.commit.sha,
                    message: result.commit.message ?? input.message,
                    commitUrl: result.commit.html_url
                },
                meta: {
                    operation: existingSha ? "updated" : "created"
                },
                warnings: []
            };
        },

        {
            retrySafe: false    //no repetir automáticamente una operación de escritura
        }

    );

}


// 5. LIST ISSUES

export async function listIssues(input: ListIssuesInput): Promise<ListIssuesOutput> {

    return withGitHubErrorHandling(
        "list_issues",
        async () => {

            const perPage = input.perPage ?? 30;

            const { data } =
                await octokit.rest.issues.listForRepo({
                    owner: input.owner,
                    repo: input.repo,
                    state: "open",
                    per_page: perPage
                });

            const issues = data
                .filter((issue) => !issue.pull_request)  //GitHub incluye pull requests en la respuesta de este endpoint. Solo se conservan issues
                .map(mapIssue);

            return {
                ok: true,
                data: issues,
                meta: {
                    total: issues.length,
                    perPage
                },
                warnings: []
            };
        },

        {
            retrySafe: true
        }

    );

}