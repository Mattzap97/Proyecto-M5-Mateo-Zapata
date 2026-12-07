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
import { TypeOf } from "zod/v3";


//============================ GITHUB RESPONSE TYPES ================================

type GitHubRepository = Awaited<ReturnType<typeof octokit.rest.repos.createForAuthenticatedUser>>["data"];

type GitHubIssue = Awaited<ReturnType<typeof octokit.rest.issues.create>>["data"];