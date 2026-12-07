/*==================================================================================================================================================
                                            GITHUB OPERATIONS
                        Funciones de negocio que consumen GitHub API REST mediante Octokit
=======================================================================================================================================================*/

import { Buffer } from "node:buffer";
import { octokit } from "./client.js"
import { getGitHubStatus, withGitHubErrorHandling } from "./errors";
import { AppError } from "../errors";
import type{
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
function mapRepository( repository: GitHubRepository): CreateRepositoryOutput["data"] {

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
function mapIssue ( issue: GitHubIssue ): CreateIssueOutput["data"] {

    return {
        id: issue.id,
        number: issue.number,
        title: issue.title,
        body: issue.body,
        state: issue.state,
        htmlUrl: issue.html_url,
        author: issue.user?.login ?? "unknown",
        createdAt: issue.created_at,

        labels: issue.labels.flatMap((label) => {
            if(typeof label === "string") {
                return [label]
            }

            return label.name ? [label.name] : [];
        })
    };

}



// 1. CREATE REPOSITORY
export async function createRepository( input: CreateRepositoryInput): Promise<CreateRepositoryOutput> {

    return withGitHubErrorHandling(
        "create_repository",
        async () => {

            const { data} = 
                await octokit.rest.repos.createForAuthenticatedUser({
                    name: input.name,
                    description: input.description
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
export async function createIssue( input: CreateIssueInput): Promise<CreateIssueOutput> {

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
export function listRepositories( _input: ListRepositoriesInput ): Promise<ListRepositoriesOutput> {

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