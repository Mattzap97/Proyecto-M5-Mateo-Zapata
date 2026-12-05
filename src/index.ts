
import { createMcpServer } from "./utils/server";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";





async function main(): Promise<void> {

    const server = createMcpServer();

    const transport = new StdioServerTransport();

    await server.connect(transport);


    console.error("[MCP] servidor iniciado correctamente mediante STDIO");

}