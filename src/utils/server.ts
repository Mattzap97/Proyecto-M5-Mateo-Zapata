/*===========================================================================================================================================
                            ARCHIVO RESPONSABLE DE CREAR EL SERVIDOR Y REGISTRAR EL CONJUNTO DE HERRAMIENTAS
==============================================================================================================================================*/

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerGithubTools } from "../tools/index.js";




export function createMcpServer(): McpServer {

    const server = new McpServer({
        name: "github_mcp_server",
        version: "1.0.0"
    });

    registerGithubTools(server);

    return server;
}