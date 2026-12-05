/*====================================================================================================================================================
                                                REGISTRO CENTRAL DE HERRAMIENTAS
======================================================================================================================================================*/
// Aqui se centralizan las cinco herramientas definidas para su registro en el MCP server.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createRepositoryTool } from "./create-repository.js";
import { createIssueTool } from "./create-issue.js";
import { listRepositoriesTool } from "./list-repositories.js";
import { createCommitTool } from "./create-commit.js";
import { listIssuesTool } from "./list-issues.js";

//=========================================== REGISTRO DE TOOLS =====================================================

export const GITHUB_TOOLS = [

    createRepositoryTool,
    createIssueTool,
    listRepositoriesTool,
    createCommitTool,
    listIssuesTool

] as const;



//======================================== REGISTRO DE TOOLS EN MCP SERVER ===================================================

export function registerGithubTools( server: McpServer): void {


    // 1. create repository
    server.registerTool(
        createRepositoryTool.name,

        {
            title: createRepositoryTool.title,
            description: createRepositoryTool.description,
            inputSchema: createRepositoryTool.inputZodSchema.shape,
            outputSchema: createRepositoryTool.outputZodSchema.shape,
            annotations: createRepositoryTool.annotations
        },

        createRepositoryTool.handler
    );


    // 2. create issue
    server.registerTool(
        createIssueTool.name,

        {
            title: createIssueTool.title,
            description: createIssueTool.description,
            inputSchema: createIssueTool.inputZodSchema.shape,
            outputSchema: createIssueTool.outputZodSchema.shape,
            annotations: createIssueTool.annotations
        },

        createIssueTool.handler
    );


    // 3. list repositories
    server.registerTool(
        listRepositoriesTool.name,

        {
            title: listRepositoriesTool.title,
            description: listRepositoriesTool.description,
            inputSchema: listRepositoriesTool.inputZodSchema.shape,
            outputSchema: listRepositoriesTool.outputZodSchema.shape,
            annotations: listRepositoriesTool.annotations
        },

        listRepositoriesTool.handler
    );


    // 4. create commit
    server.registerTool(
        createCommitTool.name,

        {
            title: createCommitTool.title,
            description: createCommitTool.description,
            inputSchema: createCommitTool.inputZodSchema.shape,
            outputSchema: createCommitTool.outputZodSchema.shape,
            annotations: createCommitTool.annotations
        },

        createCommitTool.handler
    );


    // 5. list issues
    server.registerTool(
        listIssuesTool.name,

        {
            title: listIssuesTool.title,
            description: listIssuesTool.description,
            inputSchema: listIssuesTool.inputZodSchema.shape,
            outputSchema: listIssuesTool.outputZodSchema.shape,
            annotations: listIssuesTool.annotations
        },

        listIssuesTool.handler
    );
    
}



