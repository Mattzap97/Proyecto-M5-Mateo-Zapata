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

